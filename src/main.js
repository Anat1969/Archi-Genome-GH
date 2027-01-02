import { SORTS as PSORTS, groupRows, metaOf } from './meta.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DIALS, LIBRARY, byId, similarity, nearest, ENTRIES, PAIRS, KINDS } from './data.js';
import { STATUS, rank, rowOf, loadPrints, savePrint, hashOf, isCloud } from './prints.js';
import { pairsOf, headline, atlasHtml } from './atlas.js';
import { ICON, FAM_COLOR, LIGHT } from './icons.js';
import { prepare } from './scale.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildGeometry, toSTL, plateFor, familyOf, buildParts } from './genome.js';
import { aperture } from './measure.js';
import { noteOf, saveNote, loadNotes, myPairs, notesCloud } from './notes.js';

const $ = (id) => document.getElementById(id);
const AI_URL = 'https://burcojjjuursfphflahp.supabase.co/functions/v1/analyze-genome';
const AI_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ1cmNvampqdXVyc2ZwaGZsYWhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU0Mjc4NTgsImV4cCI6MjA5MTAwMzg1OH0.4LD58fOy0R29KaIs2CER1WkIcNV0AEd6gyQ9Y80sZSk';
const fmt = (n) => (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10);

// ---------- מצב ----------
const q = new URLSearchParams(location.search);
const state = { item: byId(q.get('g')), dna: null, mm: +q.get('mm') || 100, mode: ['gallery', 'compare', 'prints'].includes(q.get('v')) ? q.get('v') : q.get('v') === 'table' ? 'gallery' : 'model',
  sort: 'size', cmp: [q.get('a') || '', q.get('b') || ''], cm: 'ready', sameScale: false, kind: '', long: 180, lift: false, uid: '' };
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
// תצוגת הדפסה: חומר אחד, כמו פלסטיק בצבע אחד, ומשטח המדפסת מתחת
const plastic = new THREE.MeshStandardMaterial({ color: '#d9d6cf', roughness: 0.7 });
const bedMesh = new THREE.Mesh(new THREE.BoxGeometry(256, 0.6, 256), new THREE.MeshStandardMaterial({ color: '#2b2e33', roughness: 1 }));
bedMesh.position.y = -0.3;
bedMesh.receiveShadow = true;
bedMesh.visible = false;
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
const bedMesh2 = bedMesh.clone(); // מגש שני, כשהחלקים הנפרדים מודפסים בנפרד
lab.add(mesh, figure, bar, bedMesh, bedMesh2);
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
  const pv = state.printView;
  mesh.material = pv ? plastic : material;
  figure.visible = bar.visible = !pv;
  bedMesh.visible = pv;
  bedMesh2.visible = false;
  $('printBtn').classList.toggle('on', pv);
  if (pv) { // בדיוק הגאומטריה של קובץ ההדפסה, במילימטרים, ממורכזת על המשטח
    const pl = plateFor(state.item.type, state.dna, state.long, state.item.dna), two = pl.plates.length > 1;
    const centre = (q, dx) => { const bb = q.boundingBox; q.translate(dx - (bb.max.x + bb.min.x) / 2, 0, -(bb.max.z + bb.min.z) / 2); return q; };
    const g = two ? mergeGeometries([centre(pl.plates[0].geo, -138), centre(pl.plates[1].geo, 138)]) : centre(pl.plates[0].geo, 0);
    g.computeBoundingBox();
    bedMesh.position.x = two ? -138 : 0; bedMesh2.position.x = 138; bedMesh2.visible = two;
    info = { ...buildGeometry(state.item.type, state.dna, state.item.color), geo: g, plate: pl };
    $('liftBtn').hidden = true;
    mesh.geometry.dispose();
    mesh.geometry = g;
    if (state.mode === 'model') setSun(0.35);
    if (refit) fit();
    return;
  }
  info = buildGeometry(state.item.type, state.dna, state.item.color);
  if (state.lift && info.hasRoof) { // הגג מתרומם, והמידות נשארות של הבניין הסגור
    const closed = info;
    info = { ...buildGeometry(state.item.type, state.dna, state.item.color, closed.dims[2] * 0.9), dims: closed.dims, closed: closed.geo };
  }
  $('liftBtn').hidden = !info.hasRoof;
  $('liftBtn').textContent = state.lift ? 'החזר גג' : 'הרם גג';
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
  if (state.printView) size.set(bedMesh2.visible ? 532 : 256, size.y, 256);
  const k = 20 / Math.max(size.x, size.z, size.y * 1.2);
  lab.scale.setScalar(k);
  controls.target.set(0, size.y * k * 0.42, 0);
  const dist = 20 * (innerWidth < 980 ? 2.5 : 2.1);
  camera.position.set(dist * 0.72, dist * 0.42, dist * 0.72);
}

// ---------- גלריה והשוואה: שני מסכים שחולקים מצלמה אחת ----------
prepare();
const stage = new THREE.Group();
stage.visible = false;
scene.add(stage);
const CELL = 12, ROW = 27;
const plateMat = new THREE.MeshStandardMaterial({ color: '#f1f0ec', roughness: 1 });
const byUid = (uid) => ENTRIES.find((e) => e.uid === uid) || ENTRIES[0];
const hasUid = (uid) => ENTRIES.find((e) => e.uid === uid); // בלי ברירת מחדל: בחירה ריקה נשארת ריקה
const SORTS = [['size', 'גודל'], [0, 'נפח'], [1, 'פתח'], ['ap', 'פתח, נמדד'], [2, 'אור'], [3, 'חומריות']];
// הפתח הנמדד: החלק של הזכוכית והפתחים בחזיתות המודל המקורי, באחוזים. מחושב פעם אחת לכל בניין.
const apMemo = new Map();
const apOf = (e) => { if (!apMemo.has(e.uid)) apMemo.set(e.uid, aperture(buildParts(e.type, e.dna))); return apMemo.get(e.uid); };
let apRank = null; // מקום כל בניין במדידה ובהערכה, מהאטום לשקוף
function apRanks() {
  if (!apRank) { const by = (f) => new Map([...ENTRIES].sort((x, y) => f(x) - f(y)).map((e, i) => [e.uid, i + 1])); apRank = { m: by((e) => apOf(e).pct), d: by((e) => e.dna[1]) }; }
  return apRank;
}
const sortVal = (e, k) => (k === 'size' ? Math.max(...e.dims) : k === 'ap' ? apOf(e).pct : e.dna[k]);
let need = { w: 60, h: 40 }, tags = [];
const v3 = new THREE.Vector3();

function clearStage() {
  stage.clear();
  $('labels').innerHTML = '';
  tags = [];
}
function addModel(e, x, z, k) {
  const m = new THREE.Mesh(e.geo, material);
  m.castShadow = m.receiveShadow = true;
  m.scale.setScalar(k);
  m.rotation.y = -0.62;
  m.position.set(x, 0, z);
  stage.add(m);
  return m;
}
function addTag(html, x, y, z, cls, onclick) {
  const el = document.createElement(onclick ? 'button' : 'div');
  el.className = cls;
  el.innerHTML = html;
  if (onclick) { el.type = 'button'; el.onclick = onclick; }
  $('labels').appendChild(el);
  tags.push({ el, p: new THREE.Vector3(x, y, z), edge: cls === 'rowLab' });
}

// תמונת מודל קטנה. כל האוסף מצולם באותה מסגרת במטרים, ולכן הגדלים בו אמיתיים זה מול זה.
function makeThumbs() {
  if (ENTRIES[0].thumb) return;
  const W = 360, H = 270, r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(W, H, false);
  const sn = new THREE.Scene();
  sn.background = new THREE.Color('#ffffff');
  const dl = new THREE.DirectionalLight('#fff6e6', 2.2);
  dl.position.set(-0.5, 1, 0.8);
  sn.add(new THREE.HemisphereLight('#ffffff', '#d8d4cc', 1.3), dl);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 4000), dir = new THREE.Vector3(1, 0.8, 1).normalize();
  const ext = (e) => { const dg = Math.hypot(e.box[0], e.box[1]); return Math.max(dg / 2, ((0.87 * e.box[2] + 0.49 * dg) / 2) * (W / H)); };
  for (const e of ENTRIES) {
    const half = ext(e) * 1.04;
    Object.assign(cam, { left: -half, right: half, top: (half * H) / W, bottom: (-half * H) / W });
    cam.updateProjectionMatrix();
    const m = new THREE.Mesh(e.geo, material);
    m.rotation.y = -0.62;
    sn.add(m);
    cam.position.copy(dir).multiplyScalar(1500).add(new THREE.Vector3(0, e.box[2] / 2, 0));
    cam.lookAt(0, e.box[2] / 2, 0);
    r.render(sn, cam);
    e.thumb = r.domElement.toDataURL('image/jpeg', 0.9);
    sn.remove(m);
  }
  r.dispose();
  r.forceContextLoss();
}

// גלריה: טור לכל אוסף. בכל שורה: המודל, התמונה של הבניין, והשמות בעברית ובאנגלית.
const plateOf = (e) => e.plate;
function layoutGallery() {
  makeThumbs();
  const key = state.sort;
  const list = ENTRIES.filter(qHit).sort((p, r) => sortVal(p, key) - sortVal(r, key)), isAp = key === 'ap', d = key === 'size' ? null : DIALS[isAp ? 1 : key], rk = isAp || key === 1 ? apRanks() : null;
  qCount(list.length, ENTRIES.length);
  // מה בדיוק ממוין, ומאיפה המספר: מדידה מהמודל, או הערכה
  const note = isAp
    ? `<span class="tag">נמדד מהמודל</span><b>פתח, נמדד</b> הוא החלק של <b>הזכוכית והפתחים הפתוחים</b> מתוך שטח החזיתות, באחוזים. איך מודדים: מביטים על המודל מארבעת הצדדים, ובודקים במה כל קרן אופקית פוגעת ראשונה. זכוכית, פתח בקיר ומרווח בין עמודים נספרים כפתח. גגות ורצפות אינם נספרים. <b>זו מדידה של המודל, לא של הבניין עצמו</b>: היא מדויקת כמו שהמודל מפורט, והיא רואה רק חזיתות חיצוניות, ולכן בית חצר שנפתח פנימה יוצא סגור. ליד כל בניין כתוב גם מקומו בהערכה, וכך רואים איפה ההערכה סוטה מהמדידה.`
    : d
    ? `<span class="tag est">הערכה, לא מדידה</span><b>${d.name}</b> הוא מכוון של אופי, על <b>סולם אחד לכל הבניינים</b>: 0 הוא <b>${d.low}</b>, 100 הוא <b>${d.high}</b>. המספר <b>אינו תלוי בגודל הבניין</b>: צריף וקתדרלה נשפטים על אותו סולם, לפי היחסים בתוך הבניין עצמו, ולכן אפשר להשוות ביניהם. מה נשפט: ${d.does} המספר נקבע בפרשנות של הבניין, ואינו מחושב מהמודל.`
    : `<span class="tag">מחושב מהמודל</span><b>גודל</b> הוא הצלע הארוכה של הבניין במציאות, במטרים. זה נתון מחושב, לא הערכה. שימו לב: בגלריה כל מודל מוגדל למלוא המסגרת, ולכן <b>התמונות אינן באותו קנה מידה</b>; המספר שליד כל בניין הוא ההשוואה האמיתית.`;
  $('gallery').innerHTML = `<h3><b>${list.length} מודלים</b> <span>מסודרים מהנמוך לגבוה לפי <b>${SORTS.find((x) => x[0] === key)[1]}</b>.</span></h3><p class="galNote">${note}</p>${list.length ? '' : '<p class="qEmpty">לא נמצא מודל שמתאים לחיפוש.</p>'}
      ${list.map((e) => {
        const pl = plateOf(e), big = pl.plates[0].size;
        return `<button type="button" class="card${e.uid === state.uid ? ' on' : ''}" data-uid="${e.uid}">
          <img class="cardModel" src="${e.thumb}" alt="מודל: ${e.label}" />
          <span class="cardPhoto" data-ph="${e.uid}"></span>
          <span class="cardText"><strong>${e.label}</strong>${en(e.titleEn)}
            <span class="who">${e.sub} ${en(e.en)}</span>
            <small>${e.place}${e.place ? ', ' : ''}${e.year}</small>${qWhy(e)}
            <small>במציאות: ${fmt(e.dims[0])} × ${fmt(e.dims[1])} מ', גובה ${fmt(e.dims[2])}</small>
            <small>בהדפסה: <b>1:${pl.ratio}</b> · ${big[0]} × ${big[1]} מ"מ, גובה ${big[2]}</small>
            <small>${e.hasRoof ? '<b>גג נפתח, פנים בנוי</b>' : 'גוש אטום, עדיין בלי פנים'}</small>
            <span class="cardBtns"><span class="dl" data-dl="${e.uid}" data-long="180">הורדה, חסכוני</span><span class="dl" data-dl="${e.uid}" data-long="250">הורדה, מלא</span><span class="dl" data-dl="${e.uid}" data-long="0">הורדה, אחיד 1:${familyOf(e.type, e.dna).ratio}</span><span class="dl" data-pv="${e.uid}">איך יודפס</span></span>
            ${key === 'size' ? `<small><b>גודל: ${fmt(Math.max(...e.dims))} מ'</b></small>` : isAp ? `<small style="color:${d.color}"><b>נמדד: ${apOf(e).pct}% מהחזית</b> · הערכה: ${e.dna[1]}</small><small class="rk${Math.abs(rk.m.get(e.uid) - rk.d.get(e.uid)) >= 8 ? ' gap' : ''}">מקום ${rk.m.get(e.uid)} במדידה, ${rk.d.get(e.uid)} בהערכה${Math.abs(rk.m.get(e.uid) - rk.d.get(e.uid)) >= 8 ? (rk.m.get(e.uid) < rk.d.get(e.uid) ? ': ההערכה פתוחה מהמדידה' : ': ההערכה סגורה מהמדידה') : ''}</small><span class="dialBar"><i style="width:${apOf(e).pct}%;background:${d.color}"></i></span><span class="dialCap"><span>0%</span><span>100%</span></span>`
              : `<small style="color:${d.color}"><b>${d.name} ${e.dna[key]} מתוך 100</b>${key === 1 ? ` · נמדד: ${apOf(e).pct}% מהחזית` : ''}</small><span class="dialBar"><i style="width:${e.dna[key]}%;background:${d.color}"></i></span><span class="dialCap"><span>${d.low}</span><span>${d.high}</span></span>`}</span></button>`;
      }).join('')}`;
  for (const e of ENTRIES) photoOf(e).then((ph) => {
    const box = document.querySelector(`[data-ph="${e.uid}"]`);
    if (box) box.innerHTML = ph ? `<img src="${ph.src}" alt="${e.label}" loading="lazy" />` : '<i>אין תמונה חופשית</i>';
  });
  markHits($('gallery'));
  $('status').innerHTML = `<b>כל המודלים באותו גודל הדפסה</b>, וקנה המידה של כל אחד כתוב לידו. הסדר: מהקטן לגדול לפי <b>${SORTS.find((x) => x[0] === key)[1]}</b>.`;
  $('scaleKey').textContent = '';
}
$('gallery').addEventListener('click', (e) => {
  const c = e.target.closest('.card');
  if (!c) return;
  const it = byUid(c.dataset.uid);
  if (e.target.dataset.dl) return saveStl(it, it.dna, '', +e.target.dataset.long);
  state.printView = !!e.target.dataset.pv;
  setMode('model');
  select(withProject(byId(it.id), it.key));
});

// השוואה: שני בניינים זה לצד זה, ומתחתם מה משותף ומה מפריד.
const WORD = (d) => (d <= 10 ? 'זהה' : d <= 30 ? 'קרוב' : 'מנוגד');
const pole = (i, n) => (n >= 60 ? DIALS[i].high : n <= 40 ? DIALS[i].low : 'באמצע');
// ---- חיפוש בתוך הדף: עזרים. פונקציות מוכרזות, כדי שיהיו זמינות מכל מקום בקובץ ----
function norm(s) { return String(s || '').toLowerCase().replace(/[־\-'"׳״.,:]/g, ' '); }
function qWords() { return norm(document.getElementById('q').value).split(/\s+/).filter(Boolean); }
function qHitText(text) { return qWords().every((w) => text.includes(w)); }
function etext(e) {
  if (!etext.m) etext.m = new Map(ENTRIES.map((x) => { const m = metaOf(x); return [x.uid, norm([x.label, x.sub, x.titleEn, x.en, x.place, x.year, x.name, x.typology, x.thesis, x.also, x.kind, m.arch, m.style, m.cult, m.country, m.continent, m.region, m.period && m.period.name].join(' '))]; }));
  return etext.m.get(e.uid) || '';
}
function qHit(e) { const w = qWords(); return !w.length || w.every((x) => etext(e).includes(x)); }
function qHitItem(it) { return !qWords().length || ENTRIES.some((e) => e.id === it.id && qHit(e)) || qHitText(norm([it.name, it.en, it.typology, it.also].join(' '))); }
// כשהמילה נמצאה בטקסט שאינו מוצג בכרטיס, מציגים את השורה שבה היא נמצאה
function qWhy(e) {
  const w = qWords();
  if (!w.length || !e) return '';
  const m = metaOf(e), seen = norm([e.label, e.titleEn, e.sub, e.en, e.place, e.year].join(' '));
  if (w.every((x) => seen.includes(x))) return '';
  const f = [e.thesis, e.typology, e.also, m.style, m.cult, m.country, m.continent, m.region, m.period && m.period.name, e.kind, e.name].find((s) => s && w.some((x) => !seen.includes(x) && norm(s).includes(x)));
  return f ? `<small class="qWhy">נמצא ב: ${f}</small>` : '';
}
function pairText(p) { return norm([p.q, p.story, p.A.label, p.B.label, p.A.sub, p.B.sub, KINDS.find((k) => k.key === p.kind).name, ...(p.points || []).flat()].join(' ')); }
function qCount(found, total) { const el = document.getElementById('qInfo'); if (!qWords().length) return; el.textContent = found ? `נמצאו ${found} מתוך ${total}` : 'לא נמצא'; el.className = found ? '' : 'none'; }
function placeOf(mode) { return { model: 'חיפוש בספרייה', gallery: 'חיפוש בגלריה', compare: 'חיפוש בהשוואות', prints: 'חיפוש בטבלת ההדפסות' }[mode]; }
function resetQuery(mode) { const q = document.getElementById('q'); q.value = ''; q.placeholder = placeOf(mode); document.getElementById('qx').hidden = true; q.parentElement.classList.remove('on'); document.getElementById('qInfo').textContent = ''; }
// מסמן את מילות החיפוש בטקסט שעל המסך
function markHits(root) {
  const words = qWords().filter((w) => w.length > 1);
  if (!words.length || !root) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) if (!walk.currentNode.parentElement.closest('mark.qm, select, option, script, style')) nodes.push(walk.currentNode);
  for (const n of nodes) {
    const low = n.nodeValue.toLowerCase(); let at = -1, len = 0;
    for (const w of words) { const i = low.indexOf(w); if (i >= 0 && (at < 0 || i < at)) { at = i; len = w.length; } }
    if (at < 0) continue;
    const hit = n.splitText(at); hit.splitText(len);
    const m = document.createElement('mark'); m.className = 'qm'; hit.parentNode.replaceChild(m, hit); m.appendChild(hit);
  }
}
// תובנה מחושבת לכל זוג בניינים: נגזרת מהנתונים (זמן, מקום, יוצר, גודל וארבעת המכוונים), ולכן קיימת גם להשוואה חופשית.
function autoInsight(A, B, { shared, top, ratio, low }) {
  const ma = metaOf(A), mb = metaOf(B), gap = Math.abs(ma.yr - mb.yr), sim = similarity(A.dna, B.dna), sameArch = ma.arch === mb.arch && !!A.en && A.en === B.en;
  const [old, neu] = ma.yr <= mb.yr ? [A, B] : [B, A], yr = (n) => (n < 0 ? `${-n} לפנה"ס` : n), samePeriod = ma.period && mb.period && ma.period.name === mb.period.name;
  const head = sameArch ? `שפה אחת, שני בניינים: ${ma.arch}`
    : sim >= 80 && gap >= 300 ? `קרבה על פני ${gap} שנים: דמיון של ${sim}%`
    : sim <= 55 && gap <= 60 ? `בני אותו זמן, שפות רחוקות: דמיון של ${sim}%`
    : sim >= 80 ? `שני בניינים קרובים: דמיון של ${sim}%`
    : sim <= 55 ? `שתי שפות רחוקות: דמיון של ${sim}% בלבד`
    : `קרובים בחלק, רחוקים בחלק: דמיון של ${sim}%`;
  const time = gap < 15 ? `נבנו כמעט באותו זמן: ${yr(ma.yr)} ו-${yr(mb.yr)}${samePeriod ? ', באותה תקופה: ' + ma.period.name : ''}`
    : `<b>${gap} שנים</b> מפרידות ביניהם. ${nm(old)} (${yr(Math.min(ma.yr, mb.yr))}) קודם ל${nm(neu)} (${yr(Math.max(ma.yr, mb.yr))})${ma.period && mb.period ? (samePeriod ? ', ושניהם באותה תקופה: ' + ma.period.name : `. התקופות: ${ma.period.name} מול ${mb.period.name}`) : ''}`;
  const place = ma.country === mb.country ? `שניהם ב${ma.country}` : ma.continent === mb.continent ? `אותה יבשת (${ma.continent}), מדינות שונות: ${ma.country} מול ${mb.country}` : `שתי יבשות: ${ma.country} (${ma.continent}) מול ${mb.country} (${mb.continent})`;
  const who = sameArch ? 'אותו אדריכל, ולכן ההבדלים הם התפתחות בתוך שפה אחת' : `${ma.arch} מול ${mb.arch}${ma.style !== mb.style ? `. הסגנון: ${ma.style} מול ${mb.style}` : `. אותו סגנון: ${ma.style}`}`;
  const hRatio = Math.max(A.dims[2], B.dims[2]) / Math.max(0.1, Math.min(A.dims[2], B.dims[2]));
  const ask = sameArch ? `מה נשאר קבוע אצל ${ma.arch} בין שני הבניינים, ומה השתנה ב${top.d.name}?`
    : top.df > 30 ? `למה ה${top.d.name} כל כך שונה: בגלל האקלים, החומר, או מה שהבית רוצה להראות?`
    : gap >= 300 ? `איך שני בניינים במרחק של ${gap} שנים מגיעים לתשובה כל כך קרובה?`
    : 'מה ההבדל בין שני הבניינים שארבעת המכוונים לא תופסים?';
  return `<div class="insAuto"><h5>${head}<small>תובנה מחושבת. הזמן, המקום והגודל הם נתונים; המכוונים והדמיון הם הערכה.</small></h5><ul>
    <li><b>זמן:</b> ${time}.</li>
    <li><b>מקום:</b> ${place}${ma.cult && mb.cult && ma.cult !== mb.cult ? `. התרבות: ${ma.cult} מול ${mb.cult}` : ''}.</li>
    <li><b>מי בנה:</b> ${who}.</li>
    <li><b>מה הכי קרוב:</b> ${shared.length ? shared.join(', ') + ' (הפרש של עד 10 נקודות)' : `${low.d.name}, וגם שם הפרש של ${low.df} נקודות. אין מכוון זהה`}.</li>
    <li><b>מה הכי מפריד:</b> ${top.d.name}, הפרש של ${top.df} נקודות. ${nm(A)} ${pole(top.i, A.dna[top.i])} (${A.dna[top.i]}), ${nm(B)} ${pole(top.i, B.dna[top.i])} (${B.dna[top.i]}).</li>
    <li><b>פתח, נמדד מהמודל:</b> ${nm(A)} ${apOf(A).pct}% מהחזית, ${nm(B)} ${apOf(B).pct}%. ${Math.sign(apOf(A).pct - apOf(B).pct) * Math.sign(A.dna[1] - B.dna[1]) < 0 ? '<b>המדידה הפוכה מההערכה</b>: לפי המכוון הסדר הפוך.' : 'המדידה וההערכה מסכימות על הסדר.'}</li>
    <li><b>גודל:</b> ${ratio < 1.3 ? 'אורך דומה' : `הגדול ארוך פי ${fmt(ratio)}`}${hRatio < 1.3 ? ', וגובה דומה' : `, והגבוה גבוה פי ${fmt(hRatio)}`}. האורך: ${fmt(Math.max(A.dims[0], A.dims[1]))} מ' מול ${fmt(Math.max(B.dims[0], B.dims[1]))} מ'. בהדפסה: 1:${A.plate.ratio} מול 1:${B.plate.ratio}.</li>
    </ul><p class="ask">שאלה לחקירה: ${ask}</p></div>
    <div class="myNote"><label for="myNote"><b>הפרשנות שלי</b><small id="noteState">${noteOf(A.uid, B.uid) ? 'שמור' : 'נשמר לבד תוך כדי כתיבה'}</small></label>
    <textarea id="myNote" maxlength="2000" rows="3" placeholder="מה אני רואה בהשוואה הזאת, ומה היא מלמדת" data-a="${A.uid}" data-b="${B.uid}">${esc(noteOf(A.uid, B.uid))}</textarea></div>`;
}
function layoutCompare() {
  clearStage();
  const A = hasUid(state.cmp[0]), B = hasUid(state.cmp[1]);
  if (!A || !B) return emptyCompare();
  $('cmpBox').hidden = false;
  const span = (e) => Math.max(e.box[0], e.box[1], e.box[2] * 1.15);
  const same = state.sameScale, big = Math.max(span(A), span(B));
  [A, B].forEach((e, i) => {
    const x = (i ? -1 : 1) * 11; // הראשון מימין, כמו שקוראים בעברית
    const img = $(i ? 'cmpImgB' : 'cmpImgA');
    img.hidden = true;
    photoOf(e).then((ph) => { if (ph && byUid(state.cmp[i]) === e) { img.src = ph.src; img.alt = e.label; img.hidden = false; } });
    addModel(e, x, 0, 17 / (same ? big : span(e)));
    addTag(`${e.label} · ${e.titleEn}<small>${e.sub} · ${e.en}</small><small>${e.place}${e.place ? ', ' : ''}${e.year} · ${fmt(e.dims[0])} × ${fmt(e.dims[1])} מ', גובה ${fmt(e.dims[2])}</small>`, x, 0, 10.5, 'lab3 on', () => { setMode('model'); select(withProject(byId(e.id), e.key)); });
  });
  need = { w: view.clientWidth < 700 ? 46 : 64, h: 30 };
  view.style.height = '';
  const rowsHtml = DIALS.map((d, i) => {
    const a = A.dna[i], b = B.dna[i], df = Math.abs(a - b);
    return `<div class="cmpRow"><b style="color:${d.color}">${d.name}</b>
      <span class="cmpBar"><i style="left:${Math.min(a, b)}%;width:${Math.max(df, 1)}%;background:${d.color}"></i><u style="left:${a}%"></u><u style="left:${b}%"></u></span>
      <span>${a} · ${pole(i, a)}</span><span>${b} · ${pole(i, b)}</span><em class="w${df <= 10 ? 0 : df <= 30 ? 1 : 2}">${WORD(df)}</em></div>`;
  }).join('');
  const diffs = DIALS.map((d, i) => ({ d, i, df: Math.abs(A.dna[i] - B.dna[i]) })).sort((p, r) => r.df - p.df);
  const shared = diffs.filter((x) => x.df <= 10).map((x) => x.d.name), top = diffs[0];
  const ratio = Math.max(span(A), span(B)) / Math.min(span(A), span(B));
  const pair = PAIRS.find((p) => (p.a === A.uid && p.b === B.uid) || (p.a === B.uid && p.b === A.uid));
  const K = pair && KINDS.find((k) => k.key === pair.kind), flip = pair && pair.a !== A.uid;
  $('cmpBox').innerHTML = `<div class="cmpHead"><span></span><span></span><span>${A.label}</span><span>${B.label}</span><span></span></div>${rowsHtml}`;
  // התובנה מוצגת מיד מתחת לבחירה, לפני המודלים: קודם הפרשנות, אחריה מה שהמכוונים מראים.
  $('cmpIns').hidden = false;
  $('cmpIns').style.setProperty('--k', K ? K.color : 'var(--ink)');
  $('cmpIns').innerHTML = `<p class="insTop"><b>${nm(A)}</b> מול <b>${nm(B)}</b>${K ? `<span class="insKind">${ICON[pair.kind]} ${K.name}</span>` : '<span class="insKind free">השוואה שלך: התובנה מחושבת מהנתונים</span>'}</p>
    ${pair ? `<p class="insQ">${pair.q}</p><p class="insStory">${pair.story} <i>(פרשנות)</i></p>` : ''}
    ${pair && pair.points ? `<table class="insPts"><tr><th></th><th>${nm(flip ? B : A)}</th><th>${nm(flip ? A : B)}</th></tr>${pair.points.map(([k, x, y]) => `<tr><th>${k}</th><td>${x}</td><td>${y}</td></tr>`).join('')}</table>` : ''}
    ${autoInsight(A, B, { shared, top, ratio, low: diffs[diffs.length - 1] })}`;
  $('status').innerHTML = `הדמיון בין שני הגנומים: <b>${similarity(A.dna, B.dna)}%</b>. המספרים הם פרשנות של הבניין, לא מדידה.`;
  $('scaleKey').textContent = same ? 'שני הבניינים באותו קנה מידה.' : 'כל בניין מוגדל למלוא המסגרת. הגודל האמיתי כתוב מתחת לשם.';
  setSun(0.4);
  groundMat.opacity = 0.12;
  resize();
}

// מסך השוואה בלי בחירה: לא מציגים תוכן ישן, אלא מה צריך לבחור עכשיו.
function emptyCompare() {
  ['cmpImgA', 'cmpImgB'].forEach((id) => { $(id).hidden = true; });
  need = { w: 64, h: 30 };
  view.style.height = '';
  $('cmpBox').hidden = true;
  $('cmpBox').innerHTML = '';
  const one = state.cmp[0] || state.cmp[1];
  $('cmpIns').hidden = false;
  $('cmpIns').style.setProperty('--k', 'var(--line)');
  $('cmpIns').innerHTML = `<p class="insWait">${state.cm === 'free' ? (one ? 'נבחר בניין אחד. <b>בחרו את הבניין השני</b>, והתובנה תופיע כאן.' : '<b>בחרו שני בניינים</b>, והתובנה תופיע כאן.') : state.kind ? '<b>בחרו השוואה</b> מהשורה השנייה, והתובנה תופיע כאן.' : '<b>בחרו סוג תובנה</b>, ואחריו השוואה. התובנה תופיע כאן.'}</p>`;
  $('status').textContent = '';
  $('scaleKey').textContent = '';
  groundMat.opacity = 0.12;
  resize();
}

function placeLabels() {
  const w = view.clientWidth, h = view.clientHeight;
  for (const t of tags) {
    v3.copy(t.p).project(ortho);
    t.el.style.left = t.edge ? '0px' : ((v3.x + 1) / 2) * w + 'px';
    t.el.style.top = ((1 - v3.y) / 2) * h + 'px';
  }
}

// שביל החזרה: כל מעבר בין דפים או בין בניינים נרשם, וכפתור החזרה מחזיר צעד אחד.
const trail = [];
let restoring = false;
function remember() {
  if (restoring || !state.item) return;
  trail.push({ mode: state.mode, id: state.item.id, key: state.item.key, cmp: [...state.cmp], cm: state.cm, kind: state.kind, pv: state.printView, long: state.long });
  if (trail.length > 40) trail.shift();
  $('backBtn').disabled = false;
}
function goBack() {
  const s = trail.pop();
  $('backBtn').disabled = !trail.length;
  if (!s) return;
  restoring = true;
  Object.assign(state, { cmp: s.cmp, cm: s.cm, kind: s.kind, printView: s.pv, long: s.long });
  renderPairs();
  if (s.mode === 'model') { setMode('model'); select(withProject(byId(s.id), s.key)); } else setMode(s.mode);
  restoring = false;
}
function setMode(mode) {
  if (mode !== state.mode) { remember(); resetQuery(mode); }
  state.mode = mode;
  document.body.className = mode;
  [...$('mode').children].forEach((b) => b.classList.toggle('on', b.dataset.mode === mode));
  const m = mode === 'model';
  stage.visible = !m;
  lab.visible = m;
  controls.enabled = m;
  $('labels').style.display = m ? 'none' : '';
  $('gallery').hidden = mode !== 'gallery';
  $('prints').hidden = mode !== 'prints';
  if (mode === 'gallery') layoutGallery();
  else if (mode === 'prints') layoutPrints();
  else if (mode === 'compare') layoutCompare();
  else { view.style.height = ''; setSun(state.dna[2] / 100); update(); }
  resize();
  syncUrl();
}
$('mode').addEventListener('click', (e) => e.target.dataset.mode && setMode(e.target.dataset.mode));

function resize() {
  const w = view.clientWidth, h = view.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  const halfH = Math.max(need.h / 2, need.w / 2 / (w / h));
  Object.assign(ortho, { left: -halfH * (w / h), right: halfH * (w / h), top: halfH, bottom: -halfH });
  ortho.position.set(0, 66, 84);
  ortho.lookAt(0, 2, 4);
  ortho.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(view);
renderer.setAnimationLoop(() => {
  if (state.mode === 'gallery' || state.mode === 'prints') return;
  if (state.mode !== 'model') {
    renderer.render(scene, ortho);
    placeLabels();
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
  const all = [state.item.id === 'photo' ? state.item : null, ...LIBRARY].filter(Boolean), inModel = state.mode === 'model', shown = inModel ? all.filter((it) => it.id === 'photo' || qHitItem(it)) : all;
  if (inModel) qCount(shown.length, all.length);
  $('list').innerHTML = (shown.length ? '' : '<p class="qEmpty">לא נמצא דבר בספרייה.</p>') + shown
    .map((it) => `<button class="item ${it.id === state.item.id ? 'on' : ''}" data-id="${it.id}" type="button">
      <svg viewBox="-16 -16 32 32" width="30" height="30">${radarSvg(it.dna, null, 14)}</svg>
      <span><strong>${it.name}</strong><small>${it.en ? `<span dir="ltr">${it.en}</span>` : it.typology}</small>${inModel ? qWhy(ENTRIES.find((e) => e.id === it.id && qHit(e))) : ''}</span></button>`)
    .join('');
  if (inModel) markHits($('list'));
}
$('list').addEventListener('click', (e) => {
  const b = e.target.closest('.item');
  if (!b) return;
  if (state.mode !== 'model') setMode('model'); else if (b.dataset.id !== state.item.id) remember();
  select(b.dataset.id === 'photo' ? state.item : byId(b.dataset.id));
});

// אדריכל עם כמה פרויקטים: הפריט הפעיל הוא האדריכל ועליו הפרויקט שנבחר.
function withProject(item, key) {
  const base = item.id === 'photo' ? item : byId(item.id);
  if (!base.projects) return item;
  const p = base.projects.find((x) => x.key === key) || base.projects[0];
  return { ...base, ...p, work: `${p.title}, ${p.place}, ${p.year}` };
}
const en = (t) => (t ? `<span class="en" dir="ltr" lang="en">${t}</span>` : '');
function renderProjects(item) {
  const box = $('projs');
  if (!item.projects) return (box.innerHTML = '');
  const fixed = [], moving = [];
  DIALS.forEach((d, i) => {
    const vals = item.projects.map((p) => p.dna[i]), lo = Math.min(...vals), hi = Math.max(...vals);
    (hi - lo <= 20 ? fixed : moving).push(hi - lo <= 20 ? `<b style="color:${d.color}">${d.name}</b> (${lo} עד ${hi})` : `<b style="color:${d.color}">${d.name}</b> (${lo} עד ${hi})`);
  });
  box.innerHTML = `<div class="projRow">${item.projects.map((p) => `<button type="button" class="proj ${p.key === item.key ? 'on' : ''}" data-key="${p.key}">
      <strong>${p.title}</strong><small class="en">${p.titleEn}</small><small>${p.place.split(',')[0]}, ${p.year}</small>
      <span class="bars">${p.dna.map((n, i) => `<i style="height:${Math.max(2, n * 0.22)}px;background:${DIALS[i].color}"></i>`).join('')}</span></button>`).join('')}</div>
    <p class="constLine"><span>קבוע בכולם:</span> ${fixed.join(', ') || 'אין'}. <span>משתנה מבניין לבניין:</span> ${moving.join(', ') || 'אין'}.</p>`;
}
$('projs').addEventListener('click', (e) => {
  const b = e.target.closest('.proj');
  if (b) select(withProject(state.item, b.dataset.key));
});

function select(item, dna) {
  item = withProject(item, item.key);
  state.item = item;
  state.uid = item.key ? item.id + ':' + item.key : item.id;
  state.dna = dna ? [...dna] : [...item.dna];
  renderList();
  $('kind').textContent = `${item.kind} · ${item.typology}`;
  $('name').textContent = item.name;
  $('name').innerHTML = `${item.name} ${en(item.en)}`;
  $('work').innerHTML = `${item.work} ${en(item.titleEn)}`;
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
      <p class="does">${d.does}</p>${i === 1 ? '<p class="meas" id="apNow" title="החלק של הזכוכית והפתחים בחזיתות המודל, כפי שהוא עכשיו"></p>' : ''}</div>`).join('');
}
$('dials').addEventListener('input', (e) => {
  state.dna[+e.target.dataset.i] = +e.target.value;
  if (state.mode !== 'model') setMode('model');
  rebuild();
  update();
});

// המדידה החיה של הפתח: מחושבת מהמודל כפי שהוא עכשיו, מעט אחרי שהמכוון נעצר
let apTimer = 0;
function measureNow() {
  clearTimeout(apTimer);
  apTimer = setTimeout(() => {
    const el = $('apNow');
    if (!el || state.item.id === 'photo' && !state.item.type) return;
    const now = aperture(buildParts(state.item.type, state.dna)).pct, same = state.dna.every((x, i) => x === state.item.dna[i]);
    const orig = same ? now : aperture(buildParts(state.item.type, state.item.dna)).pct;
    el.innerHTML = `<b>נמדד מהמודל: ${now}% מהחזית</b> זכוכית ופתחים${same ? '' : `. במקור: ${orig}%`}`;
  }, 180);
}
function update() {
  measureNow();
  const { item, dna } = state;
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
    if (state.printView) $('status').innerHTML = `<b>תצוגת הדפסה:</b> זה בדיוק הקובץ שיורד. כל משטח כהה הוא משטח המדפסת, 256 × 256 מ"מ. בצבע אחד, כמו שיודפס.`;
    $('scaleKey').innerHTML = `במטרים: ${fmt(w)} × ${fmt(d)}, גובה ${fmt(h)}. ${item.measured ? 'לפי מידות הבניין' : 'המידות הן הערכה'}. הפס הכהה: ${info.bar.len} מ'. הדמות: 1.75 מ'.`;
  }
  const pl = plateFor(item.type, dna, state.long, item.dna);
  $('stlMine').disabled = !changed;
  $('stlMine').textContent = changed ? `הורדה: עם השינויים שלי, 1:${pl.ratio}` : 'הזיזו מכוון כדי ליצור גרסה משלכם';
  $('stlOrig').textContent = `הורדת קובץ ההדפסה: המקור`;
  const sz = pl.plates[0].size;
  $('printInfo').innerHTML = `<b>${state.long === 180 ? 'חסכוני' : state.long ? 'ממלא את המדפסת' : 'אחיד למשפחת ' + familyOf(item.type, item.dna).name}: 1:${pl.ratio}.</b>${pl.fits ? '' : ' <b>אחרי השינוי במכוונים המודל כבר לא נכנס למדפסת בקנה המידה הזה.</b>'} <b>${pl.plates.length > 1 ? 'שני מגשים, שני קבצים: הגוף באחד, ושאר החלקים בשני' : 'קובץ אחד עם כל החלקים'}</b>: ${pl.loose > 1 ? (pl.loose + 1) + ' חלקים שמתלבשים זה על זה, מונחים זה לצד זה,' : pl.hasRoof ? 'הגוף, הגג לצידו,' : 'המודל'} פיתוח השטח ואדם בגובה ${pl.person} מ"מ. גודל: ${sz[0]} × ${sz[1]} מ"מ, גובה ${sz[2]}. שטח: <b>${pl.area} סמ"ר</b>. קיר של 20 ס"מ יוצא ${pl.wall} מ"מ. ${pl.hasRoof ? '' : '<b>המודל הזה עדיין גוש אטום, בלי פנים.</b>'}${state.long === 180 && pl.ratio > 600 ? ' <b>בניין גדול: בגודל החסכוני הפרטים דקים מדי. מומלץ להדפיס בגודל המלא.</b>' : ''}`;
  const p = new URLSearchParams({ g: item.id === 'photo' ? nearest(dna).item.id : item.id, d: dna.join('.') });
  if (item.key) p.set('p', item.key);
  if (state.mode === 'model') history.replaceState(null, '', '?' + p);
}

$('reset').onclick = () => select(state.item);
$('liftBtn').onclick = () => {
  state.lift = !state.lift;
  controls.autoRotate = false;
  rebuild();
  update();
  if (info.hasMid) fit(); // שלושה חלקים זה לצד זה: מרחיקים את המצלמה כדי שכולם ייכנסו
  // מבט מלמעלה כשהגג מורם, כדי שהפנים ייראו
  const d = camera.position.distanceTo(controls.target), up = state.lift ? 0.78 : 0.42, side = Math.sqrt((1 - up * up) / 2);
  camera.position.set(controls.target.x + d * side, controls.target.y + d * up, controls.target.z + d * side);
};
$('printBtn').onclick = () => {
  state.printView = !state.printView;
  state.lift = false;
  controls.autoRotate = false;
  $('spinBtn').classList.remove('on');
  rebuild(true);
  update();
};
function saveStl(e, dna, tag, long, only = -1) {
  const pl = plateFor(e.type, dna, long, e.dna), links = [];
  pl.plates.forEach((x, i) => {
    if (only >= 0 && i !== only) return;
    const name = `${(e.titleEn || e.id).replace(/[^A-Za-z0-9]+/g, '-')}${tag}_1to${pl.ratio}${pl.plates.length > 1 ? `_plate${i + 1}of${pl.plates.length}` : ''}.stl`;
    const url = URL.createObjectURL(new Blob([toSTL(x.geo, 0, 1).buffer], { type: 'application/octet-stream' }));
    links.push([name, url]);
    // הקובץ הראשון יורד מיד, בתוך הלחיצה עצמה: דפדפן חוסם הורדה שמגיעה באיחור, אחרי כמה הורדות רצופות. השני יורד מיד אחריו.
    const go = () => { const a = document.createElement('a'); a.href = url; a.download = name; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove(); };
    i && only < 0 ? setTimeout(go, i * 700) : go();
    setTimeout(() => URL.revokeObjectURL(url), 300000);
  });
  // גיבוי: קישור ישיר לכל קובץ, למקרה שהדפדפן חסם את ההורדה האוטומטית
  let box = document.getElementById('dlBox');
  if (!box) { box = document.createElement('div'); box.id = 'dlBox'; document.body.appendChild(box); }
  box.innerHTML = `<b>${e.label || e.titleEn}: ההורדה התחילה.</b> לא ירד? ${links.map(([n, u], i) => `<a href="${u}" download="${n}">${links.length > 1 ? `מגש ${i + 1}` : 'לחצו כאן להורדה'}</a>`).join(' · ')}<button type="button" aria-label="סגירה">✕</button>`;
  box.hidden = false;
  box.querySelector('button').onclick = () => (box.hidden = true);
  clearTimeout(saveStl.t); saveStl.t = setTimeout(() => (box.hidden = true), 60000);
}
function download(dna, tag) {
  return saveStl(state.item, dna, tag === 'mine' ? '_mine' : '', state.long);
}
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
  state.long = +b.dataset.long;
  if (state.printView) rebuild(true);
  [...$('sizes').children].forEach((x) => x.classList.toggle('on', x === b));
  update();
});
$('stlMine').onclick = () => download(state.dna, 'mine');
$('stlOrig').onclick = () => download(state.item.dna, 'source');

// ---------- סרגלי הכפתורים: מבטים, גלריה, השוואה ----------
const VIEWS = { iso: [0.65, 0.42, 0.65], top: [0.001, 1, 0.02], front: [0, 0.12, 1], side: [1, 0.12, 0] };
$('viewBar').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.view) {
    const d = camera.position.distanceTo(controls.target), v = new THREE.Vector3(...VIEWS[b.dataset.view]).normalize();
    controls.autoRotate = false;
    camera.position.copy(controls.target).addScaledVector(v, d);
  } else if (b.id === 'spinBtn') controls.autoRotate = !controls.autoRotate;
  $('spinBtn').classList.toggle('on', controls.autoRotate);
});
$('sortBar').innerHTML = '<b class="crumb">גלריה</b><span>סדר לפי</span>' + SORTS.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
const markSort = () => [...$('sortBar').querySelectorAll('button')].forEach((b) => b.classList.toggle('on', b.dataset.k === String(state.sort)));
$('sortBar').addEventListener('click', (e) => {
  const k = e.target.dataset.k;
  if (k === undefined) return;
  state.sort = k === 'size' || k === 'ap' ? k : +k;
  markSort();
  layoutGallery();
});
markSort();
const opts = '<option value="">בחרו בניין</option>' + ENTRIES.map((e) => `<option value="${e.uid}">${e.label} · ${e.sub} · ${e.titleEn}</option>`).join('');
const nm = (e) => (/^בית (חצר|מגורים|סוחר)$/.test(e.label) ? e.sub : e.label); // שם כללי מדי מוחלף בשם הטיפוס
const pairOf = (a, b) => PAIRS.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));
['cmpA', 'cmpB'].forEach((id, i) => {
  $(id).innerHTML = opts;
  $(id).onchange = (e) => { state.cmp[i] = e.target.value; renderPairs(); layoutCompare(); syncUrl(); };
});
let noteTimer = 0;
$('cmpIns').addEventListener('input', (ev) => {
  const el = ev.target;
  if (el.id !== 'myNote') return;
  $('noteState').textContent = 'שומר';
  clearTimeout(noteTimer);
  noteTimer = setTimeout(async () => {
    const ok = await saveNote(el.dataset.a, el.dataset.b, el.value);
    if ($('noteState')) $('noteState').textContent = ok ? 'נשמר בענן' : 'נשמר בדפדפן הזה בלבד';
    renderMine();
  }, 700);
});
// ההשוואות שהמשתמשת כתבה להן פרשנות: רשימה לחזרה מהירה, מסוננת לפי החיפוש
function renderMine() {
  const list = myPairs().map((r) => ({ r, A: hasUid(r.uids[0]), B: hasUid(r.uids[1]) })).filter((x) => x.A && x.B && qHitText(norm([x.A.label, x.B.label, x.A.sub, x.B.sub, x.r.note].join(' '))));
  $('cmpMine').innerHTML = list.length ? list.map((x) => `<button type="button" data-mine="${x.r.key}" class="${state.cmp.includes(x.A.uid) && state.cmp.includes(x.B.uid) ? 'on' : ''}" title="${esc(x.r.note.slice(0, 200))}">${nm(x.A)} מול ${nm(x.B)}</button>`).join('') : `<em>${myPairs().length ? 'אין פרשנות שמתאימה לחיפוש' : 'עוד לא נכתבה פרשנות. בוחרים שני בניינים, וכותבים בתיבה "הפרשנות שלי".'}</em>`;
  markHits($('cmpMine'));
}
$('cmpMine').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-mine]');
  if (!b) return;
  state.cmp = b.dataset.mine.split('|');
  renderPairs(); layoutCompare(); syncUrl();
});
$('cmpChips').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-chip]');
  if (!b) return;
  const u = b.dataset.chip, [x, y] = state.cmp;
  state.cmp = !x ? [u, ''] : x === u ? ['', ''] : !y ? [x, u] : [u, '']; // לחיצה ראשונה, שנייה, ואז מתחילים מחדש
  renderPairs(); layoutCompare(); syncUrl();
});
// שני מנגנונים נפרדים: השוואות שהוכנו מראש (מתויקות לפי סוג התובנה), והשוואה חופשית של המשתמשת. מעבר ביניהם מאפס את הבחירה.
function renderPairs() {
  const k = KINDS.find((x) => x.key === state.kind), ready = state.cm === 'ready';
  [...$('cmpMode').children].forEach((b) => b.classList.toggle('on', b.dataset.cm === state.cm));
  $('cmpReady').hidden = !ready;
  $('cmpFree').hidden = ready;
  $('cmpA').value = state.cmp[0] || '';
  $('cmpB').value = state.cmp[1] || '';
  $('cmpKinds').innerHTML = KINDS.map((x) => `<button type="button" data-kind="${x.key}" class="kindBtn${x.key === state.kind ? ' on' : ''}" style="--k:${x.color}">${ICON[x.key]}${x.name} · ${pairsOf(x.key).length}</button>`).join('');
  $('kindDef').textContent = k ? k.def : '';
  $('stepPairs').style.setProperty('--k', k ? k.color : 'var(--line)');
  const qw = qWords(), pl = (k ? pairsOf(state.kind) : qw.length && ready ? pairsOf() : []).filter((p) => qHitText(pairText(p)));
  const chips = ENTRIES.filter(qHit);
  if (ready) qCount(pl.length, k ? pairsOf(state.kind).length : pairsOf().length); else qCount(chips.length, ENTRIES.length);
  $('stepPairs').classList.toggle('off', !k && !qw.length);
  $('cmpChips').innerHTML = chips.length ? chips.map((e) => `<button type="button" data-chip="${e.uid}" class="${state.cmp.includes(e.uid) ? 'on' : ''}" title="${e.sub} · ${e.place}${e.place ? ', ' : ''}${e.year}">${state.cmp.includes(e.uid) ? `<b>${state.cmp.indexOf(e.uid) + 1}</b>` : ''}${e.label}</button>`).join('') : '<em>לא נמצא בניין שמתאים לחיפוש</em>';
  $('cmpPairs').innerHTML = pl.length || k ? (pl.length ? '' : '<em>אין בסוג הזה השוואה שמתאימה לחיפוש</em>') + pl.map((p) => `<button type="button" data-i="${p.i}" class="${p.a === state.cmp[0] && p.b === state.cmp[1] ? 'on' : ''}" title="${p.q}">${nm(p.A)} מול ${nm(p.B)}</button>`).join('') : qw.length ? '<em>לא נמצאה השוואה שמתאימה לחיפוש</em>' : '<em>קודם בוחרים סוג תובנה, או מקלידים מילת חיפוש</em>';
  markHits($('cmpReady')); markHits($('cmpChips'));
  renderMine();
  $('cmpReset').hidden = !(state.kind || state.cmp[0] || state.cmp[1]);
}
function resetCompare(cm = state.cm) {
  state.cm = cm;
  state.cmp = ['', ''];
  state.kind = '';
  renderPairs();
  if (state.mode === 'compare') { layoutCompare(); syncUrl(); }
}
{ const cur = pairOf(state.cmp[0], state.cmp[1]); if (cur) { state.kind = cur.kind; state.cmp = [cur.a, cur.b]; } else if (hasUid(state.cmp[0]) && hasUid(state.cmp[1])) state.cm = 'free'; else state.cmp = ['', '']; }
renderPairs();
$('cmpMode').addEventListener('click', (e) => { const cm = e.target.dataset.cm; if (cm && cm !== state.cm) { resetQuery('compare'); resetCompare(cm); } });
$('cmpReset').onclick = () => resetCompare();
$('cmpKinds').addEventListener('click', (e) => {
  const b = e.target.closest('[data-kind]');
  if (!b) return;
  state.kind = b.dataset.kind; // סוג חדש: ההשוואה הקודמת יורדת מהמסך
  state.cmp = ['', ''];
  renderPairs();
  layoutCompare();
  syncUrl();
});
function openPair(p) {
  state.cm = 'ready';
  state.cmp = [p.a, p.b];
  state.kind = p.kind;
  renderPairs();
  if (state.mode !== 'compare') setMode('compare'); else { layoutCompare(); syncUrl(); }
}
// תיק ההשוואות: כל ההשוואות לפי סוג, עם הורדה כמסמך
$('atlasBtn').onclick = () => {
  $('atlasLead').textContent = headline();
  $('atlasList').innerHTML = KINDS.map((k) => `<h3 style="border-right:8px solid ${k.color};color:${k.color}">${ICON[k.key]} ${k.name} <small>${k.def}</small></h3>` + pairsOf(k.key).map((p) => `<button type="button" class="atl" data-i="${p.i}"><b>${p.A.label} מול ${p.B.label}</b><small>${p.q} · ${similarity(p.A.dna, p.B.dna)}% דמיון</small></button>`).join('')).join('');
  $('atlas').showModal();
};
$('atlasList').addEventListener('click', (e) => { const b = e.target.closest('.atl'); if (b) { $('atlas').close(); openPair(PAIRS[b.dataset.i]); } });
function saveText(text, name, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const today = () => new Date().toISOString().slice(0, 10);
$('atlasDoc').onclick = () => saveText(atlasHtml(today()), `archi-genome-comparisons-${today()}.doc`, 'application/msword');
$('atlasPage').onclick = () => saveText(atlasHtml(today()), `archi-genome-comparisons-${today()}.html`, 'text/html');
$('cmpPairs').addEventListener('click', (e) => {
  const p = PAIRS[e.target.dataset.i];
  if (p) openPair(p);
});
$('sameScale').onchange = (e) => { state.sameScale = e.target.checked; layoutCompare(); };
function syncUrl() {
  if (state.mode === 'model') return;
  const p = new URLSearchParams({ v: state.mode });
  if (state.mode === 'compare' && state.cmp[0] && state.cmp[1]) { p.set('a', state.cmp[0]); p.set('b', state.cmp[1]); }
  history.replaceState(null, '', '?' + p);
}

// ---------- הדפסות: מה הודפס, מי הבא בתור, והקובץ העדכני של כל מודל ----------
const famMemo = new Map();
function famOf(e) { // קנה המידה המשפחתי, מספר המגשים והגודל, מחושבים מהמודל העדכני
  if (!famMemo.has(e.uid)) {
    const pl = plateFor(e.type, e.dna, 0, e.dna), f = familyOf(e.type, e.dna);
    famMemo.set(e.uid, { ratio: pl.ratio, name: f.name, n: pl.plates.length, size: pl.plates.map((x) => x.size) });
    pl.plates.forEach((x) => x.geo.dispose());
  }
  return famMemo.get(e.uid);
}
const baseOrd = new Map();
function printRows() {
  const all = ENTRIES.map((e) => ({ e, f: famOf(e) })).sort((x, y) => x.f.ratio - y.f.ratio || Math.max(...x.e.dims) - Math.max(...y.e.dims));
  all.forEach((x, i) => baseOrd.set(x.e.uid, (i + 1) * 10));
  return all.map((x) => ({ ...x, r: rowOf(x.e.uid, baseOrd.get(x.e.uid)) })).sort((x, y) => x.f.ratio - y.f.ratio || rank(x.r.status) - rank(y.r.status) || x.r.ord - y.r.ord);
}
const PCOLS = { ord: ['סדר', (x) => x.r.ord], name: ['בניין', (x) => x.e.label], year: ['שנה', (x) => metaOf(x.e).yr], scale: ['קנה מידה וגודל', (x) => x.f.ratio * 1000 + Math.max(...x.f.size[0])], status: ['מצב', (x) => rank(x.r.status)], date: ['תאריך', (x) => x.r.printed_on || ''], note: ['הערה', (x) => x.r.note || ''] };
const pcol = () => { try { const c = JSON.parse(localStorage.getItem('ag-pcol') || 'null'); return c && PCOLS[c.k] ? c : null; } catch { return null; } };
const cmpv = (a, b) => (typeof a === 'number' && typeof b === 'number' ? a - b : !a && b ? 1 : a && !b ? -1 : String(a).localeCompare(String(b), 'he')); // שדה ריק תמיד בסוף
const stale = (x) => x.r.status === 'printed' && x.r.model_hash && x.r.model_hash !== hashOf(x.e);
function layoutPrints() {
  const psort = localStorage.getItem('ag-psort') || 'fam', every = printRows(), base = every.filter((x) => qHit(x.e)), rows = psort === 'fam' ? base : psort === 'none' ? [...base].sort((x, y) => metaOf(x.e).yr - metaOf(y.e).yr) : groupRows(base, psort), done = rows.filter((x) => x.r.status === 'printed').length, next = rows.find((x) => x.r.status === 'next'), old = rows.filter(stale).length;
  // מיון לפי עמודה: פועל בתוך הקבוצות של הסידור הנוכחי. לחיצה שלישית מחזירה לסדר הרגיל.
  const col = pcol();
  if (col) { const f = PCOLS[col.k][1], byGrp = (x) => (psort === 'fam' ? x.f.ratio : psort === 'none' ? 0 : x.g.order); rows.sort((x, y) => byGrp(x) - byGrp(y) || col.d * cmpv(f(x), f(y))); }
  const th = (k) => `<th><button type="button" class="colBtn${col && col.k === k ? ' on' : ''}" data-col="${k}" title="מיון לפי העמודה">${PCOLS[k][0]}<i>${col && col.k === k ? (col.d > 0 ? '↑' : '↓') : '↕'}</i></button></th>`;
  let fam = 0, grp = null;
  const cnt = Object.fromEntries(STATUS.map(([k]) => [k, rows.filter((x) => x.r.status === k).length])), nm = Object.fromEntries(STATUS);
  const lights = ['printed', 'next', 'fix', 'queue'];
  qCount(base.length, every.length);
  $('prints').innerHTML = `<div class="psort tools"><b class="crumb">הדפסות</b><span>קיבוץ</span>${[...PSORTS, ['none', 'בלי קיבוץ: רצף אחד']].map(([k, n]) => `<button type="button" data-psort="${k}" aria-pressed="${k === psort}">${n}</button>`).join('')}<i class="sep"></i><span>מיון: לחיצה על כותרת עמודה${psort === 'none' ? ', על <b>כל הטבלה</b>' : ', בתוך כל קבוצה'}. ${col ? `עכשיו לפי <b>${PCOLS[col.k][0]}</b>` : psort === 'none' ? 'עכשיו לפי <b>שנה</b>' : ''}</span></div>
    <div class="lights"><span class="prog">${lights.map((k) => (cnt[k] ? `<i style="flex:${cnt[k]};background:${LIGHT[k]}" title="${nm[k]}: ${cnt[k]}"></i>` : '')).join('')}</span>
      ${lights.map((k) => `<span class="leg"><span class="lamp" style="background:${LIGHT[k]}">${ICON[k]}</span><b>${cnt[k]}</b> ${nm[k]}</span>`).join('')}
      <span class="leg sepL">${ICON.down} הורדת הקובץ</span><span class="leg">${ICON.eye} איך יודפס</span></div>
    <h3><b>הודפסו ${done} מתוך ${rows.length}.</b> <span>${next ? `הבא בתור: <b>${next.e.label}</b>, 1:${next.f.ratio}.` : 'עוד לא נבחר הבא בתור: בחרו "הבא בתור" בעמודת המצב.'}${old ? ` <b>${old} מודלים עודכנו אחרי שהודפסו.</b>` : ''}</span>
      <button type="button" id="csvBtn">${ICON.table} הורדת הטבלה</button></h3>
    <table class="ptab"><thead><tr>${Object.keys(PCOLS).map(th).join('')}<th>הקובץ העדכני</th></tr></thead><tbody>
    ${rows.map((x) => {
      const { e, f, r } = x, head = f.ratio !== fam ? `<tr class="fam" style="--f:${FAM_COLOR[f.ratio]}"><td colspan="8">${ICON.house} <b>${f.name}</b> · קנה מידה אחיד 1:${f.ratio} · ${rows.filter((y) => y.f.ratio === f.ratio && y.r.status === 'printed').length} מתוך ${rows.filter((y) => y.f.ratio === f.ratio).length} הודפסו</td></tr>` : '';
      fam = f.ratio;
      const g = x.g, gHead = g && g.key !== grp ? `<tr class="fam grp"><td colspan="8"><b>${g.title}</b> · ${g.detail} · ${g.n === 1 ? 'מודל אחד' : g.n + ' מודלים'}</td></tr>` : '';
      if (g) grp = g.key;
      return `${psort === 'fam' ? head : gHead}<tr data-uid="${e.uid}" class="s-${r.status}" style="--l:${LIGHT[r.status]};--f:${FAM_COLOR[f.ratio]}">
        <td><input type="number" class="ord" value="${r.ord}" min="0" max="99999" aria-label="מקום בתור" /></td>
        <td><b>${e.label}</b> ${en(e.titleEn)}<small>${e.sub} · ${e.place}</small>${qWhy(e)}</td>
        <td><b>${e.year}</b></td>
        <td><b class="famTag">1:${f.ratio}</b><small>${f.n > 1 ? 'שני מגשים' : 'מגש אחד'} · ${f.size.map((s) => `${s[0]} × ${s[1]} × ${s[2]}`).join(' + ')} מ"מ</small></td>
        <td><span class="stCell"><span class="lamp" style="background:${LIGHT[r.status]}">${ICON[r.status]}</span><select class="st" aria-label="מצב">${STATUS.map(([k, n]) => `<option value="${k}"${k === r.status ? ' selected' : ''}>${n}</option>`).join('')}</select></span>${stale(x) ? '<small class="warn">המודל עודכן אחרי ההדפסה</small>' : ''}</td>
        <td><input type="date" class="dt" value="${r.printed_on || ''}" aria-label="תאריך ההורדה או ההדפסה" title="נרשם לבד בהורדת הקובץ" /></td>
        <td><input type="text" class="nt" value="${esc(r.note)}" maxlength="300" placeholder="צבע, חומר, מה לתקן" aria-label="הערה" /></td>
        <td>${f.n > 1 ? f.size.map((_, i) => `<button type="button" class="dl" data-i="${i}" title="הורדת מגש ${i + 1}">${ICON.down} מגש ${i + 1}</button>`).join(' ') : `<button type="button" class="dl" data-i="0">${ICON.down} הורדה</button>`} <button type="button" class="pv" title="איך יודפס" aria-label="איך יודפס">${ICON.eye}</button></td></tr>`;
    }).join('')}</tbody></table>${rows.length ? '' : '<p class="qEmpty">לא נמצא בניין שמתאים לחיפוש.</p>'}`;
  markHits($('prints').querySelector('tbody'));
  printStatus();
  $('scaleKey').textContent = '';
}
function printStatus() {
  const c = isCloud();
  $('status').innerHTML = `<b>הקובץ נבנה ברגע ההורדה מהמודל העדכני</b>, ולכן הקישור תמיד מעודכן. ${c ? ICON.cloud + ' כל שינוי בטבלה <b>נשמר בענן</b> מיד.' : c === false ? 'השינויים <b>נשמרים בדפדפן הזה בלבד</b>; השמירה בענן עוד לא פעילה.' : 'בודק שמירה בענן.'}`;
}
async function editPrint(uid, patch) {
  await savePrint(uid, patch, baseOrd.get(uid));
  if (state.mode === 'prints') layoutPrints();
}
$('prints').addEventListener('change', async (ev) => {
  const tr = ev.target.closest('tr[data-uid]');
  if (!tr) return;
  const uid = tr.dataset.uid, e = byUid(uid), t = ev.target, r = rowOf(uid, baseOrd.get(uid));
  if (t.classList.contains('st')) {
    const patch = { status: t.value };
    if (t.value === 'printed') Object.assign(patch, { printed_on: r.printed_on || today(), model_hash: hashOf(e) });
    if (t.value === 'next') for (const o of ENTRIES) if (o.uid !== uid && rowOf(o.uid).status === 'next') await savePrint(o.uid, { status: 'queue' }, baseOrd.get(o.uid)); // רק אחד הוא הבא בתור
    return editPrint(uid, patch);
  }
  if (t.classList.contains('dt')) return editPrint(uid, { printed_on: t.value || null });
  if (t.classList.contains('nt')) return editPrint(uid, { note: t.value.slice(0, 300) });
  if (t.classList.contains('ord')) return editPrint(uid, { ord: Math.max(0, Math.min(99999, Math.round(+t.value) || 0)) });
});
$('prints').addEventListener('click', (ev) => {
  const ps = ev.target.closest('[data-psort]');
  if (ps) { localStorage.setItem('ag-psort', ps.dataset.psort); return layoutPrints(); }
  const cb = ev.target.closest('[data-col]');
  if (cb) { const c = pcol(), k = cb.dataset.col; if (c && c.k === k && c.d < 0) localStorage.removeItem('ag-pcol'); else localStorage.setItem('ag-pcol', JSON.stringify({ k, d: c && c.k === k ? -1 : 1 })); return layoutPrints(); }
  if (ev.target.closest('#csvBtn')) {
    const cell = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"', name = Object.fromEntries(STATUS);
    const lines = [['סדר', 'בניין', 'שם באנגלית', 'אדריכל או סגנון', 'אדריכל', 'שנות האדריכל', 'סגנון', 'תקופה', 'שנה', 'יבשת', 'מדינה', 'תרבות', 'משפחה', 'קנה מידה', 'מגשים', 'מצב', 'הודפס בתאריך', 'הערה', 'קישור'], ...printRows().map(({ e, f, r }) => { const m = metaOf(e); return [r.ord, e.label, e.titleEn, e.sub, m.arch, m.life, m.style, m.period.name, e.year, m.continent, m.country, m.cult, f.name, '1:' + f.ratio, f.n, name[r.status], r.printed_on || '', r.note, `${location.origin}/?g=${e.id}${e.key ? '&p=' + e.key : ''}`]; })];
    return saveText(lines.map((l) => l.map(cell).join(',')).join('\r\n'), `archi-genome-prints-${today()}.csv`, 'text/csv');
  }
  const tr = ev.target.closest('tr[data-uid]');
  if (!tr || !ev.target.closest('button')) return;
  const it = byUid(tr.dataset.uid);
  const dl = ev.target.closest('.dl');
  if (dl) { saveStl(it, it.dna, '', 0, +dl.dataset.i); return rowOf(it.uid).printed_on === today() ? null : editPrint(it.uid, { printed_on: today() }); } // הורדה תמיד פתוחה, בכל מצב של השורה // הורדה היא יום ההדפסה: התאריך נרשם לבד
  state.printView = true; // תצוגת ההדפסה בקנה המידה המשפחתי, כמו הקובץ שיורד
  state.long = 0;
  [...$('sizes').children].forEach((x) => x.classList.toggle('on', x.dataset.long === '0'));
  setMode('model');
  select(withProject(byId(it.id), it.key));
});
loadPrints().then(() => (state.mode === 'prints' ? layoutPrints() : null));
loadNotes().then(() => { if (state.mode === 'compare') { renderPairs(); if (!document.activeElement || document.activeElement.id !== 'myNote') layoutCompare(); } });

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
// תמונה לכל פריט: קובץ מאומת בוויקישיתוף, ואם אין, התמונה החופשית הראשית של הערך בוויקיפדיה.
async function photoOf(e) {
  if (e.img) return { src: e.img, page: e.imgPage, artist: e.imgBy || '', license: 'נחלת הכלל' }; // איור מקור שנשמר באפליקציה
  const k = e.file || 'wiki:' + e.wiki;
  if (k in refCache && !e.file) return refCache[k];
  try {
    if (e.file) return await commonsInfo(e.file);
    if (!e.wiki) return (refCache[k] = null);
    const u = 'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&piprop=thumbnail%7Cname&pithumbsize=960&pilicense=free&titles=' + encodeURIComponent(e.wiki);
    const pg = Object.values((await (await fetch(u)).json()).query.pages)[0];
    return (refCache[k] = pg.thumbnail ? { src: pg.thumbnail.source, page: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(pg.pageimage), artist: '', license: 'תמונה חופשית מוויקיפדיה' } : null);
  } catch { return null; }
}
async function renderRef(item) {
  const box = $('ref');
  if (item.id === 'photo') return (box.innerHTML = '');
  const wikiLink = item.wiki ? `<a href="https://en.wikipedia.org/wiki/${item.wiki}" target="_blank" rel="noopener">הבניין בוויקיפדיה</a>` : '';
  const cap = item.projects
    ? `<figcaption><b>${item.title}</b> ${en(item.titleEn)}<br><span class="lbl">אדריכל:</span> ${item.name} ${en(item.en)}<br><span class="lbl">מקום:</span> ${item.place}<br><span class="lbl">שנה:</span> ${item.year}<div class="credit" id="refCredit">${wikiLink}</div></figcaption>`
    : `<figcaption><span class="lbl">צורת המודל, מפרויקט אחד:</span><br><b>${item.work}</b> ${en(item.titleEn)}<br>
    <span class="lbl">המכוונים, מהשפה כולה. ניכרת גם ב:</span><br>${item.also}${item.why ? `<details class="why"><summary>למה דווקא הוא: <b>${item.rep}</b></summary>${item.why}</details>` : ''}<div class="credit" id="refCredit">${wikiLink}</div></figcaption>`;
  box.innerHTML = `<img id="refImg" alt="${item.work}" />` + cap;
  const ref = await photoOf(item);
  if (state.item !== item) return;
  if (!ref) return $('refImg').replaceWith(Object.assign(document.createElement('div'), { className: 'noimg', textContent: 'לא נמצאה תמונה חופשית של הבניין.' }));
  const credit = `${item.img ? "איור" : "צילום"}: ${ref.artist || 'לא צוין'}, ${ref.license}, <a href="${ref.page}" target="_blank" rel="noopener">המקור</a>`;
  $('refImg').src = ref.src;
  $('refCredit').innerHTML = credit;
  $('refImg').onclick = () => {
    $('bigImg').src = ref.src;
    $('bigCap').innerHTML = `<b>${item.work}</b>. ${credit}`;
    $('big').showModal();
  };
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
    if (state.mode !== 'model') setMode('model');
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

// חיפוש לפי מילות מפתח בסרגל הראשי: בניינים, אדריכלים, סגנונות, מקומות, תקופות והשואות. כל המילים צריכות להימצא.
// חיפוש בתוך הדף הנוכחי בלבד: מסנן תוך כדי הקלדה, מסמן את המילה, והאיפוס מחזיר את הכול. מעבר לדף אחר מאפס אותו.
function runSearch() {
  const on = !!$('q').value.trim();
  $('qx').hidden = !on;
  $('q').parentElement.classList.toggle('on', on);
  if (!on) { $('qInfo').textContent = ''; $('qInfo').className = ''; }
  if (state.mode === 'gallery') layoutGallery();
  else if (state.mode === 'prints') layoutPrints();
  else if (state.mode === 'compare') renderPairs();
  else renderList();
}
let qTimer = 0;
$('q').addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(runSearch, 90); });
$('q').addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('q').value = ''; runSearch(); } });
$('qx').onclick = () => { $('q').value = ''; runSearch(); $('q').focus(); };
$('q').placeholder = placeOf(state.mode);
$('backBtn').onclick = goBack;
