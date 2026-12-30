import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DIALS, LIBRARY, byId, similarity, nearest } from './data.js';
import { buildGeometry, toSTL, buildPlate } from './genome.js';

const $ = (id) => document.getElementById(id);
const AI_URL = 'https://burcojjjuursfphflahp.supabase.co/functions/v1/analyze-genome';
const AI_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ1cmNvampqdXVyc2ZwaGZsYWhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU0Mjc4NTgsImV4cCI6MjA5MTAwMzg1OH0.4LD58fOy0R29KaIs2CER1WkIcNV0AEd6gyQ9Y80sZSk';
const fmt = (n) => (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10);

// ---------- מצב ----------
const q = new URLSearchParams(location.search);
const state = { item: byId(q.get('g')), dna: null, mm: +q.get('mm') || 100, mode: q.get('v') === 'table' ? 'table' : 'model', ax: { y: 0, x: 1 }, trueScale: false };
const fromUrl = (q.get('d') || '').split('.').map(Number);
state.dna = fromUrl.length === 4 && fromUrl.every((n) => n >= 0 && n <= 100) ? fromUrl : [...state.item.dna];

// ---------- סצנה ----------
const canvas = $('canvas'), view = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#ffffff');
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 500);
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 500);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.7;
controls.maxPolarAngle = Math.PI / 2 - 0.03;
controls.addEventListener('start', () => (controls.autoRotate = false));

const hemi = new THREE.HemisphereLight('#ffffff', '#efece6', 1);
const sun = new THREE.DirectionalLight('#fff6e6', 2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 200 });
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.03;
scene.add(hemi, sun, sun.target);

const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0 });
const dark = new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.9 });
const groundMat = new THREE.ShadowMaterial({ opacity: 0.2 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// תצוגת המודל: הבניין, דמות אדם בגובה 1.75 מ', ופס מידה. הכול במטרים, ומוקטן יחד לתצוגה.
const lab = new THREE.Group();
const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
mesh.castShadow = mesh.receiveShadow = true;
const figure = new THREE.Group();
const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.45, 0.26), dark);
body.position.y = 0.725;
const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.24), dark);
head.position.y = 1.62;
figure.add(body, head);
const bar = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), dark);
lab.add(mesh, figure, bar);
scene.add(lab);
let info = null;

function setSun(l) {
  const el = THREE.MathUtils.degToRad(62 - 44 * l), az = 0.75;
  sun.position.set(Math.cos(el) * Math.sin(az) * 90, Math.sin(el) * 90, Math.cos(el) * Math.cos(az) * 90);
  sun.intensity = 1.3 + 1.6 * l;
  hemi.intensity = 1.7 - 0.9 * l;
  groundMat.opacity = 0.16 + 0.22 * l;
}
function rebuild(refit = false) {
  info = buildGeometry(state.item.type, state.dna, state.item.color);
  if (state.lift && info.hasRoof) { // הגג מתרומם, והמידות נשארות של הבניין הסגור
    const closed = info;
    info = { ...buildGeometry(state.item.type, state.dna, state.item.color, closed.dims[2] * 0.9), dims: closed.dims, closed: closed.geo };
  }
  $('liftBtn').hidden = !info.hasRoof;
  $('liftBtn').textContent = state.lift ? 'החזר גג' : 'הרם גג';
  $('stlKit').hidden = !info.hasRoof;
  mesh.geometry.dispose();
  mesh.geometry = info.geo;
  figure.position.set(...info.figure);
  bar.scale.set(info.bar.len, info.bar.t, info.bar.t);
  bar.position.set(info.bar.pos[0], info.bar.pos[1] + info.bar.t / 2, info.bar.pos[2]);
  material.roughness = 0.45 + 0.5 * (state.dna[3] / 100);
  if (state.mode === 'model') setSun(state.dna[2] / 100);
  if (refit) fit();
}
function fit() {
  const size = info.geo.boundingBox.getSize(new THREE.Vector3());
  const k = 20 / Math.max(size.x, size.z, size.y * 1.2);
  lab.scale.setScalar(k);
  controls.target.set(0, size.y * k * 0.42, 0);
  const dist = 20 * (innerWidth < 980 ? 2.5 : 2.1);
  camera.position.set(dist * 0.72, dist * 0.42, dist * 0.72);
}

// ---------- טבלה: כל הספרייה בסצנה אחת, לפי שלושה צירים ----------
const table = new THREE.Group();
table.visible = false;
scene.add(table);
const CELL = 12, COLS = 5, FIT = 7.4, ROW = CELL * 2.05;
const pedMat = new THREE.MeshStandardMaterial({ color: '#f1f0ec', roughness: 1 });
const WHITE = new THREE.Color('#ffffff');
let cells = null, rowInfo = [];
function buildTable() {
  cells = LIBRARY.map((item) => {
    const g = buildGeometry(item.type, item.dna, item.color);
    const m = new THREE.Mesh(g.geo, material);
    m.castShadow = m.receiveShadow = true;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), pedMat);
    ped.castShadow = ped.receiveShadow = true;
    const grp = new THREE.Group();
    grp.add(ped, m);
    table.add(grp);
    const size = g.geo.boundingBox.getSize(new THREE.Vector3());
    const btn = document.createElement('button');
    btn.className = 'lab3';
    btn.type = 'button';
    btn.onclick = () => { setMode('model'); select(item); };
    $('labels').appendChild(btn);
    return { item, grp, m, ped, size, btn };
  });
}
function layoutTable() {
  if (!cells) buildTable();
  const { y, x } = state.ax;
  const z = [2, 3, 0, 1].find((i) => i !== y && i !== x); // הציר השלישי: אור, אלא אם כבר נבחר
  $('axZ').textContent = DIALS[z].name;
  pedMat.color.copy(WHITE).lerp(new THREE.Color(DIALS[z].color), 0.18); // הבמה בצבע הציר השלישי
  const sorted = [...cells].sort((p, r) => p.item.dna[y] - r.item.dna[y]);
  const rows = [sorted.slice(0, 4), sorted.slice(4, 8), sorted.slice(8)];
  const big = Math.max(...cells.map((c) => Math.max(c.size.x, c.size.z, c.size.y)));
  rowInfo = [];
  rows.forEach((row, r) => {
    row.sort((p, w) => p.item.dna[x] - w.item.dna[x]);
    const zc = (1 - r) * ROW; // שורה נמוכה קרובה למצלמה
    rowInfo.push({ z: zc, lo: row[0].item.dna[y], hi: Math.max(...row.map((c) => c.item.dna[y])) });
    row.forEach((c, i) => {
      const ph = 0.25 + (c.item.dna[z] / 100) * 3.4;
      const k = state.trueScale ? (FIT * 1.25) / big : FIT / Math.max(c.size.x, c.size.z, c.size.y);
      c.grp.position.set((i - (row.length - 1) / 2) * CELL, 0, zc);
      c.ped.scale.set(CELL * 0.7, ph, CELL * 0.7);
      c.ped.position.y = ph / 2;
      c.m.scale.setScalar(k);
      c.m.rotation.y = -0.62; // מבט שלושה רבעים על כל מודל
      c.m.position.y = ph;
      c.anchor = new THREE.Vector3(c.grp.position.x, 0, zc + CELL * 0.4);
      c.btn.innerHTML = `${c.item.name}<small>${DIALS[x].name} ${c.item.dna[x]} · ${DIALS[z].name} ${c.item.dna[z]}</small>`;
      c.btn.classList.toggle('on', c.item.id === state.item.id);
    });
  });
  [...$('labels').querySelectorAll('.rowLab')].forEach((e) => e.remove());
  rowInfo.forEach((r) => {
    r.el = Object.assign(document.createElement('div'), { className: 'rowLab' });
    r.el.innerHTML = `<b>${DIALS[y].name}</b> ${r.lo} עד ${r.hi}`;
    $('labels').appendChild(r.el);
  });
  $('status').innerHTML = `<b>שורות:</b> ${DIALS[y].name}, מ${DIALS[y].low} (קרוב) אל ${DIALS[y].high} (רחוק). <b>בתוך שורה:</b> ${DIALS[x].name}, מ${DIALS[x].low} משמאל אל ${DIALS[x].high} מימין. <b>גובה הבמה:</b> ${DIALS[z].name}.`;
  $('scaleKey').textContent = state.trueScale ? 'כל המודלים באותו קנה מידה. לחיצה על שם פותחת את המודל.' : 'כל מודל מוגדל לגודל התא. לחיצה על שם פותחת את המודל.';
  setSun(0.3);
  groundMat.opacity = 0.1;
  resize();
}
const v3 = new THREE.Vector3();
function placeLabels() {
  const w = view.clientWidth, h = view.clientHeight;
  const put = (el, p, dx = 0) => {
    v3.copy(p).project(ortho);
    el.style.left = ((v3.x + 1) / 2) * w + dx + 'px';
    el.style.top = ((1 - v3.y) / 2) * h + 'px';
  };
  cells.forEach((c) => put(c.btn, c.anchor));
  rowInfo.forEach((r) => {
    put(r.el, v3.set(-(COLS / 2) * CELL, 0, r.z));
    r.el.style.left = '0px';
  });
}

function setMode(mode) {
  state.mode = mode;
  const t = mode === 'table';
  document.body.classList.toggle('table', t);
  [...$('mode').children].forEach((b) => b.classList.toggle('on', b.dataset.mode === mode));
  $('tableBar').hidden = !t;
  $('labels').style.display = t ? '' : 'none';
  table.visible = t;
  lab.visible = !t;
  controls.enabled = !t;
  if (t) layoutTable();
  else { $('scaleKey').textContent = ''; setSun(state.dna[2] / 100); update(); }
  resize();
}
$('mode').addEventListener('click', (e) => e.target.dataset.mode && setMode(e.target.dataset.mode));

function resize() {
  const w = view.clientWidth, h = view.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  const needW = (COLS * CELL) / 2 + 2, needH = 27, halfH = Math.max(needH, needW / (w / h));
  Object.assign(ortho, { left: -halfH * (w / h), right: halfH * (w / h), top: halfH, bottom: -halfH });
  ortho.position.set(0, 66, 84);
  ortho.lookAt(0, 2, 4);
  ortho.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(view);
renderer.setAnimationLoop(() => {
  if (state.mode === 'table') {
    renderer.render(scene, ortho);
    if (cells) placeLabels();
  } else {
    controls.update();
    renderer.render(scene, camera);
  }
});

// ---------- מכ"ם: המקור בקו, הגרסה שלך במילוי ----------
function radarSvg(dna, orig, r = 50) {
  const pt = (val, i) => {
    const ang = (i * Math.PI) / 2 - Math.PI / 2, k = (r * val) / 100;
    return `${(Math.cos(ang) * k).toFixed(1)},${(Math.sin(ang) * k).toFixed(1)}`;
  };
  const poly = (d) => d.map(pt).join(' ');
  const axes = DIALS.map((d, i) => `<line x1="0" y1="0" x2="${pt(100, i).split(',')[0]}" y2="${pt(100, i).split(',')[1]}" stroke="${d.color}" stroke-width="${r > 20 ? 2 : 1.4}"/>`).join('');
  return `<polygon points="${poly([100, 100, 100, 100])}" fill="none" stroke="#e3e3e0"/>${axes}
    <polygon points="${poly(dna)}" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.6"/>
    ${orig ? `<polygon points="${poly(orig)}" fill="none" stroke="#9a9a9a" stroke-dasharray="3 3"/>` : ''}`;
}

// ---------- ממשק ----------
function renderList() {
  $('list').innerHTML = [state.item.id === 'photo' ? state.item : null, ...LIBRARY]
    .filter(Boolean)
    .map((it) => `<button class="item ${it.id === state.item.id ? 'on' : ''}" data-id="${it.id}" type="button">
      <svg viewBox="-16 -16 32 32" width="30" height="30">${radarSvg(it.dna, null, 14)}</svg>
      <span><strong>${it.name}</strong><small>${it.typology}</small></span></button>`)
    .join('');
}
$('list').addEventListener('click', (e) => {
  const b = e.target.closest('.item');
  if (!b) return;
  if (state.mode === 'table') setMode('model');
  select(b.dataset.id === 'photo' ? state.item : byId(b.dataset.id));
});

// אדריכל עם כמה פרויקטים: הפריט הפעיל הוא האדריכל ועליו הפרויקט שנבחר.
function withProject(item, key) {
  const base = item.id === 'photo' ? item : byId(item.id);
  if (!base.projects) return item;
  const p = base.projects.find((x) => x.key === key) || base.projects[0];
  return { ...base, ...p, work: `${p.title}, ${p.place}, ${p.year}` };
}
function renderProjects(item) {
  const box = $('projs');
  if (!item.projects) return (box.innerHTML = '');
  const fixed = [], moving = [];
  DIALS.forEach((d, i) => {
    const vals = item.projects.map((p) => p.dna[i]), lo = Math.min(...vals), hi = Math.max(...vals);
    (hi - lo <= 20 ? fixed : moving).push(hi - lo <= 20 ? `<b style="color:${d.color}">${d.name}</b> (${lo} עד ${hi})` : `<b style="color:${d.color}">${d.name}</b> (${lo} עד ${hi})`);
  });
  box.innerHTML = `<div class="projRow">${item.projects.map((p) => `<button type="button" class="proj ${p.key === item.key ? 'on' : ''}" data-key="${p.key}">
      <strong>${p.title}</strong><small>${p.place.split(',')[0]}, ${p.year}</small>
      <span class="bars">${p.dna.map((n, i) => `<i style="height:${Math.max(2, n * 0.22)}px;background:${DIALS[i].color}"></i>`).join('')}</span></button>`).join('')}</div>
    <p class="constLine"><span>קבוע בשלושתם:</span> ${fixed.join(', ') || 'אין'}. <span>משתנה מבניין לבניין:</span> ${moving.join(', ') || 'אין'}.</p>`;
}
$('projs').addEventListener('click', (e) => {
  const b = e.target.closest('.proj');
  if (b) select(withProject(state.item, b.dataset.key));
});

function select(item, dna) {
  item = withProject(item, item.key);
  state.item = item;
  state.dna = dna ? [...dna] : [...item.dna];
  renderList();
  $('kind').textContent = `${item.kind} · ${item.typology}`;
  $('name').textContent = item.name;
  $('work').textContent = item.work;
  $('thesis').textContent = item.story || item.thesis;
  renderProjects(item);
  renderDials();
  renderRef(item);
  rebuild(true);
  update();
}

function renderDials() {
  $('dials').innerHTML = DIALS.map((d, i) => `<div class="dial" style="--c:${d.color}">
      <div class="dialTop"><b>${d.name}</b><span class="delta" id="dl${i}"></span><output id="out${i}"></output></div>
      <div class="track"><span class="orig" style="--o:${state.item.dna[i] / 100}" title="המקור: ${state.item.dna[i]}"></span>
        <input type="range" min="0" max="100" value="${state.dna[i]}" data-i="${i}" aria-label="${d.name}" /></div>
      <div class="poles"><span>${d.low}</span><span>${d.high}</span></div>
      <p class="does">${d.does}</p></div>`).join('');
}
$('dials').addEventListener('input', (e) => {
  state.dna[+e.target.dataset.i] = +e.target.value;
  if (state.mode === 'table') setMode('model');
  rebuild();
  update();
});

function update() {
  const { item, dna, mm } = state;
  let changed = 0;
  dna.forEach((val, i) => {
    $('out' + i).textContent = val;
    const dlt = val - item.dna[i];
    if (dlt) changed++;
    $('dl' + i).textContent = dlt ? (dlt > 0 ? '+' : '') + dlt : '';
    document.querySelector(`input[data-i="${i}"]`).style.setProperty('--p', val + '%');
  });
  $('radar').innerHTML = radarSvg(dna, item.dna);
  const near = nearest(dna, changed ? null : item.id);
  const self = similarity(dna, item.dna);
  if (state.mode === 'model') {
    $('status').innerHTML = !changed
      ? `הגנום המקורי. הקרוב אליו ביותר בספרייה: <b>${near.item.name}</b> (${near.s}% דמיון).`
      : near.item.id === item.id
        ? `שינית <b>${changed}</b> מכוונים, ועדיין נשארת אצל <b>${item.name}</b> (${self}% דמיון למקור).`
        : `שינית <b>${changed}</b> מכוונים, והתקרבת אל <b>${near.item.name}</b> (${near.s}%). למקור נשארו ${self}%.`;
    const [w, d, h] = info.dims;
    $('scaleKey').innerHTML = `במטרים: ${fmt(w)} × ${fmt(d)}, גובה ${fmt(h)}. ${item.measured ? 'לפי מידות הבניין' : 'המידות הן הערכה'}. הפס הכהה: ${info.bar.len} מ'. הדמות: 1.75 מ'.`;
  }
  $('stlMine').disabled = !changed;
  $('stlMine').textContent = changed ? 'הורדת קובץ: עם השינויים שלי' : 'הזיזו מכוון כדי ליצור גרסה משלכם';
  const s = toSTL(info.closed || mesh.geometry, mm);
  const pl = info.hasRoof ? buildPlate(item.type, dna, 300) : null;
  $('printInfo').innerHTML = `קובץ <b>STL</b>: ${s.size[0]} × ${s.size[1]} מ"מ, גובה ${s.size[2]}. קנה מידה <b>1:${s.ratio}</b>. הבסיס מחבר את כל החלקים. חלקים שלוחים דורשים <b>תמיכות</b>.` + (pl ? `<br><b>ערכה מתפרקת, 1:300:</b> גוף וגג נפרד, ${pl.size[0]} × ${pl.size[1]} מ"מ, גובה ${pl.size[2]}. ${pl.fits ? 'נכנסת למשטח המדפסת.' : 'גדולה ממשטח המדפסת.'}` : '');
  const p = new URLSearchParams({ g: item.id === 'photo' ? nearest(dna).item.id : item.id, d: dna.join('.') });
  if (item.key) p.set('p', item.key);
  if (state.mode === 'table') p.set('v', 'table');
  history.replaceState(null, '', '?' + p);
}

$('reset').onclick = () => select(state.item);
$('liftBtn').onclick = () => {
  state.lift = !state.lift;
  controls.autoRotate = false;
  rebuild();
  update();
  // מבט מלמעלה כשהגג מורם, כדי שהפנים ייראו
  const d = camera.position.distanceTo(controls.target), up = state.lift ? 0.78 : 0.42, side = Math.sqrt((1 - up * up) / 2);
  camera.position.set(controls.target.x + d * side, controls.target.y + d * up, controls.target.z + d * side);
};
$('stlKit').onclick = () => {
  const pl = buildPlate(state.item.type, state.dna, 300);
  const { buffer } = toSTL(pl.geo, 0, 1);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([buffer], { type: 'model/stl' }));
  a.download = `archi-genome-${state.item.id}-${state.item.key || ''}-kit-1to300.stl`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$('share').onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    flash($('share'), 'הקישור הועתק');
  } catch { flash($('share'), 'העתיקו משורת הכתובת'); }
};
function flash(btn, text) {
  const old = btn.textContent;
  btn.textContent = text;
  setTimeout(() => (btn.textContent = old), 1600);
}
$('sizes').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  state.mm = +b.dataset.mm;
  [...$('sizes').children].forEach((x) => x.classList.toggle('on', x === b));
  update();
});
[...$('sizes').children].forEach((x) => x.classList.toggle('on', +x.dataset.mm === state.mm));

function download(dna, tag) {
  const { geo } = buildGeometry(state.item.type, dna, state.item.color);
  const { buffer } = toSTL(geo, state.mm);
  geo.dispose();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([buffer], { type: 'model/stl' }));
  a.download = `archi-genome-${state.item.id}${state.item.key ? '-' + state.item.key : ''}-${tag}-${dna.join('-')}-${state.mm}mm.stl`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
$('stlMine').onclick = () => download(state.dna, 'mine');
$('stlOrig').onclick = () => download(state.item.dna, 'source');

// ---------- בקרי הטבלה ----------
for (const [id, key] of [['axY', 'y'], ['axX', 'x']]) {
  $(id).innerHTML = DIALS.map((d, i) => `<option value="${i}">${d.name}</option>`).join('');
  $(id).value = state.ax[key];
  $(id).onchange = (e) => {
    const other = key === 'y' ? 'x' : 'y', val = +e.target.value;
    if (state.ax[other] === val) state.ax[other] = state.ax[key]; // שני הצירים מתחלפים, לא מתנגשים
    state.ax[key] = val;
    $('axY').value = state.ax.y;
    $('axX').value = state.ax.x;
    layoutTable();
  };
}
$('trueScale').onchange = (e) => { state.trueScale = e.target.checked; layoutTable(); };

// ---------- פרויקט העוגן: התמונה שהמודל נשען עליה ----------
const refCache = {};
const esc = (t) => String(t ?? '').replace(/<[^>]*>/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).trim();
async function commonsInfo(file) {
  if (refCache[file]) return refCache[file];
  const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=extmetadata%7Curl&iiurlwidth=960&titles=' + encodeURIComponent('File:' + file);
  const j = await (await fetch(u)).json();
  const ii = Object.values(j.query.pages)[0].imageinfo?.[0];
  if (!ii) throw new Error('no image');
  const e = ii.extmetadata || {};
  return (refCache[file] = { src: ii.thumburl || ii.url, page: ii.descriptionurl, artist: esc(e.Artist?.value).slice(0, 60), license: esc(e.LicenseShortName?.value) });
}
async function renderRef(item) {
  const box = $('ref');
  if (item.id === 'photo') return (box.innerHTML = '');
  const wikiLink = item.wiki ? `<a href="https://en.wikipedia.org/wiki/${item.wiki}" target="_blank" rel="noopener">הבניין בוויקיפדיה</a>` : '';
  const cap = item.projects
    ? `<figcaption><b>${item.title}</b><br><span class="lbl">אדריכל:</span> ${item.name}<br><span class="lbl">מקום:</span> ${item.place}<br><span class="lbl">שנה:</span> ${item.year}<div class="credit" id="refCredit">${wikiLink}</div></figcaption>`
    : `<figcaption><span class="lbl">צורת המודל, מפרויקט אחד:</span><br><b>${item.work}</b><br>
    <span class="lbl">המכוונים, מהשפה כולה. ניכרת גם ב:</span><br>${item.also}<div class="credit" id="refCredit">${wikiLink}</div></figcaption>`;
  box.innerHTML = (item.file ? `<img id="refImg" alt="${item.work}" />` : `<div class="noimg">לא נמצאה תמונה חופשית מאומתת של הבניין.</div>`) + cap;
  if (!item.file) return;
  try {
    const ref = await commonsInfo(item.file);
    if (state.item !== item) return;
    const credit = `צילום: ${ref.artist || 'לא צוין'}, ${ref.license}, <a href="${ref.page}" target="_blank" rel="noopener">ויקישיתוף</a>`;
    $('refImg').src = ref.src;
    $('refCredit').innerHTML = credit;
    $('refImg').onclick = () => {
      $('bigImg').src = ref.src;
      $('bigCap').innerHTML = `<b>${item.work}</b>. ${credit}`;
      $('big').showModal();
    };
  } catch {
    if (state.item !== item) return;
    $('refImg').replaceWith(Object.assign(document.createElement('div'), { className: 'noimg', textContent: 'התמונה לא נטענה כרגע.' }));
  }
}

// ---------- גנום מתמונה ----------
$('file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const msg = $('uploadMsg');
  msg.textContent = 'הבינה קוראת את התמונה. זה לוקח כמה שניות.';
  try {
    const img = await createImageBitmap(file);
    const k = Math.min(1, 1024 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * k);
    c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const res = await fetch(AI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: AI_KEY, Authorization: 'Bearer ' + AI_KEY },
      body: JSON.stringify({ imageUrl: c.toDataURL('image/jpeg', 0.85) }),
    });
    const g = await res.json();
    if (!res.ok || g.error) throw new Error(g.error || res.status);
    const dna = [g.volume, g.aperture, g.light, g.materiality].map((n) => Math.max(0, Math.min(100, Math.round(n))));
    const near = nearest(dna).item;
    if (state.mode === 'table') setMode('model');
    select({
      id: 'photo', kind: 'התמונה שלך', name: 'גנום מתמונה', type: near.type, color: near.color,
      typology: `על הטיפולוגיה של ${near.name}`, work: file.name, dna,
      thesis: (g.narrative || '').split(/(?<=[.!?])\s/)[0],
    });
    msg.textContent = `הגנום נקרא. המודל נבנה על הטיפולוגיה הקרובה ביותר: ${near.name}.`;
  } catch (err) {
    msg.textContent = 'הקריאה נכשלה. נסו תמונה אחרת, או שוב בעוד דקה.';
    console.error(err);
  }
});

// ---------- איך זה עובד ----------
$('howDials').innerHTML = DIALS.map((d) => `<div class="howDial"><i style="background:${d.color}"></i><b>${d.name}</b><span>${d.does}</span></div>`).join('');
$('howBtn').onclick = () => $('how').showModal();
if (!localStorage.getItem('ag-seen')) {
  localStorage.setItem('ag-seen', '1');
  $('how').showModal();
}

resize();
select(withProject(state.item, q.get('p')), q.get('d') ? state.dna : null);
setMode(state.mode);
