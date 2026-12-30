import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DIALS, LIBRARY, byId, similarity, nearest } from './data.js';
import { buildGeometry, toSTL } from './genome.js';

const $ = (id) => document.getElementById(id);
const AI_URL = 'https://burcojjjuursfphflahp.supabase.co/functions/v1/analyze-genome';
const AI_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ1cmNvampqdXVyc2ZwaGZsYWhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU0Mjc4NTgsImV4cCI6MjA5MTAwMzg1OH0.4LD58fOy0R29KaIs2CER1WkIcNV0AEd6gyQ9Y80sZSk';

// ---------- מצב ----------
const q = new URLSearchParams(location.search);
const state = { item: byId(q.get('g')), dna: null, mm: +q.get('mm') || 100 };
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
Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28, near: 1, far: 140 });
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.03;
scene.add(hemi, sun, sun.target);

const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0 });
const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
mesh.castShadow = mesh.receiveShadow = true;
const groundMat = new THREE.ShadowMaterial({ opacity: 0.2 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(mesh, ground);

function rebuild(refit = false) {
  const { geo } = buildGeometry(state.item.type, state.dna, state.item.color);
  mesh.geometry.dispose();
  mesh.geometry = geo;
  const l = state.dna[2] / 100, m = state.dna[3] / 100;
  const el = THREE.MathUtils.degToRad(62 - 44 * l), az = 0.75;
  sun.position.set(Math.cos(el) * Math.sin(az) * 60, Math.sin(el) * 60, Math.cos(el) * Math.cos(az) * 60);
  sun.intensity = 1.3 + 1.6 * l;
  hemi.intensity = 1.7 - 0.9 * l;
  groundMat.opacity = 0.16 + 0.22 * l;
  material.roughness = 0.45 + 0.5 * m;
  if (refit) fit();
}
function fit() {
  const bb = mesh.geometry.boundingBox;
  const size = bb.getSize(new THREE.Vector3());
  const r = Math.max(size.x, size.z, size.y * 1.2);
  controls.target.set(0, size.y * 0.42, 0);
  const dist = r * (innerWidth < 980 ? 2.5 : 2.1);
  camera.position.set(dist * 0.72, dist * 0.42, dist * 0.72);
}
function resize() {
  const w = view.clientWidth, h = view.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(view);
renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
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
  select(b.dataset.id === 'photo' ? state.item : byId(b.dataset.id));
});

function select(item, dna) {
  state.item = item;
  state.dna = dna ? [...dna] : [...item.dna];
  renderList();
  $('kind').textContent = `${item.kind} · ${item.typology}`;
  $('name').textContent = item.name;
  $('work').textContent = item.work;
  $('thesis').textContent = item.thesis;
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
  $('status').innerHTML = !changed
    ? `הגנום המקורי. הקרוב אליו ביותר בספרייה: <b>${near.item.name}</b> (${near.s}% דמיון).`
    : near.item.id === item.id
      ? `שינית <b>${changed}</b> מכוונים, ועדיין נשארת אצל <b>${item.name}</b> (${self}% דמיון למקור).`
      : `שינית <b>${changed}</b> מכוונים, והתקרבת אל <b>${near.item.name}</b> (${near.s}%). למקור נשארו ${self}%.`;
  $('stlMine').disabled = !changed;
  $('stlMine').textContent = changed ? 'הורדת קובץ: עם השינויים שלי' : 'הזיזו מכוון כדי ליצור גרסה משלכם';
  const s = toSTL(mesh.geometry, mm).size;
  $('printInfo').innerHTML = `קובץ <b>STL</b> במילימטרים: ${s[0]} × ${s[1]} × ${s[2]} גובה, על בסיס שמחבר את כל החלקים. חלקים שלוחים דורשים <b>תמיכות</b> בתוכנת ההדפסה.`;
  const p = new URLSearchParams({ g: item.id === 'photo' ? nearest(dna).item.id : item.id, d: dna.join('.') });
  history.replaceState(null, '', '?' + p);
}

$('reset').onclick = () => select(state.item);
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
  const id = state.item.id === 'photo' ? 'photo' : state.item.id;
  a.download = `archi-genome-${id}-${tag}-${dna.join('-')}-${state.mm}mm.stl`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
$('stlMine').onclick = () => download(state.dna, 'mine');
$('stlOrig').onclick = () => download(state.item.dna, 'source');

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
  const cap = `<figcaption><span class="lbl">צורת המודל, מפרויקט אחד:</span><br><b>${item.work}</b><br>
    <span class="lbl">המכוונים, מהשפה כולה. ניכרת גם ב:</span><br>${item.also}<div class="credit" id="refCredit">${wikiLink}</div></figcaption>`;
  box.innerHTML = (item.file ? `<img id="refImg" alt="${item.work}" />` : `<div class="noimg">לא נמצאה תמונה חופשית מאומתת של הבניין.</div>`) + cap;
  if (!item.file) return;
  try {
    const info = await commonsInfo(item.file);
    if (state.item !== item) return;
    const credit = `צילום: ${info.artist || 'לא צוין'}, ${info.license}, <a href="${info.page}" target="_blank" rel="noopener">ויקישיתוף</a>`;
    $('refImg').src = info.src;
    $('refCredit').innerHTML = credit;
    $('refImg').onclick = () => {
      $('bigImg').src = info.src;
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
select(state.item, state.dna);
