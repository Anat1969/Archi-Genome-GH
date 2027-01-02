// בדיקה: כל טיפולוגיה נבנית בכל קצוות המכוונים, והמכוונים באמת משנים את המודל.
import assert from 'node:assert/strict';
import { LIBRARY } from '../src/data.js';
import { buildGeometry, toSTL, buildParts, buildPlate, FAMILIES, familyOf, plateFor } from '../src/genome.js';

const sig = (type, dna) => {
  const { geo } = buildGeometry(type, dna, '#aaaaaa');
  const p = geo.attributes.position.array, c = geo.attributes.color.array;
  let s = 0;
  for (let i = 0; i < p.length; i++) s += p[i] * ((i % 7) + 1) + c[i] * 3;
  return s;
};

let checked = 0;
const ALL = LIBRARY.flatMap((it) => (it.projects ? it.projects.map((p) => ({ ...it, ...p, id: it.id + ':' + p.key })) : [it]));
for (const it of ALL) {
  for (const dna of [it.dna, [0, 0, 0, 0], [100, 100, 100, 100], [0, 100, 0, 100], [100, 0, 100, 0]]) {
    const { geo } = buildGeometry(it.type, dna, it.color);
    const pos = geo.attributes.position.array;
    assert.ok(pos.every(Number.isFinite), `${it.id}: ערך לא סופי`);
    assert.ok(Math.abs(geo.boundingBox.min.y) < 1e-6, `${it.id}: הבסיס לא על אפס`);
    const stl = toSTL(geo, 100);
    assert.equal(stl.buffer.byteLength, 84 + stl.triangles * 50, `${it.id}: גודל STL`);
    assert.equal(Math.max(stl.size[0], stl.size[1]), 100, `${it.id}: קנה מידה`);
    assert.ok(stl.size[2] > 5 && stl.size[2] < 260, `${it.id}: גובה ${stl.size[2]}`);
    checked++;
  }
  // כל אחד מארבעת המכוונים חייב לשנות את המודל.
  ['נפח', 'פתח', 'אור', 'חומריות'].forEach((name, i) => {
    const lo = [50, 50, 50, 50], hi = [50, 50, 50, 50];
    lo[i] = 10; hi[i] = 90;
    assert.notEqual(sig(it.type, lo), sig(it.type, hi), `${it.id}: המכוון ${name} לא משנה את המודל`);
  });
  assert.ok(buildParts(it.type, it.dna).length > 3, `${it.id}: מעט מדי גופים`);
}
// כיוון הדפנות: בכל גוף, אין צלע שמופיעה פעמיים באותו כיוון. דופן הפוכה (למשל של חור) עלולה לגרום לתוכנת ההדפסה למלא את החור.
for (const it of ALL) {
  let bad = 0;
  for (const p of buildParts(it.type, it.dna)) {
    if (!p.g) continue;
    const q = p.g.index ? p.g.toNonIndexed() : p.g, a = q.attributes.position.array, E = new Map();
    const key = (i) => `${a[i].toFixed(4)},${a[i + 1].toFixed(4)},${a[i + 2].toFixed(4)}`;
    for (let i = 0; i < a.length; i += 9) {
      const k = [key(i), key(i + 3), key(i + 6)];
      if (k[0] === k[1] || k[1] === k[2] || k[0] === k[2]) continue;
      for (let j = 0; j < 3; j++) { const d = k[j] + '>' + k[(j + 1) % 3]; E.set(d, (E.get(d) || 0) + 1); }
    }
    for (const [d, n] of E) { const [u, w] = d.split('>'), r = E.get(w + '>' + u) || 0; if (n > r && !(r === 0 && n === 1)) bad += n - r; }
  }
  assert.equal(bad, 0, `${it.id}: ${bad} צלעות של דפנות הפוכות`);
}
// קנה מידה: המידות הראשיות של פרויקטי העוגן המדודים, במטרים.
const dims = (id) => buildGeometry(LIBRARY.find((x) => x.id === id).type, LIBRARY.find((x) => x.id === id).dna, '#aaa').dims;
const near = (val, want, tol, msg) => assert.ok(Math.abs(val - want) <= tol, `${msg}: ${val.toFixed(1)} במקום ${want}`);
// כנסיית האור לפי שרטוט העבודה: 18.38 אורך חיצוני, ועם הקיר החופשי 21.5. הגובה מרצפת המזבח (‎-0.95) עד ראש הגג.
near(dims('ando')[2], 7.6, 0.5, 'כנסיית האור גובה'); near(dims('ando')[0], 21.5, 1, 'כנסיית האור אורך');
{ const c = buildGeometry('azuma', [95, 5, 70, 90], '#aaa').dims; near(c[0], 14.25, 0.1, 'בית אזומה אורך'); near(c[1], 3.45, 0.1, 'בית אזומה רוחב'); near(c[2], 6.1, 0.15, 'בית אזומה גובה'); }
near(dims('gothic')[1], 130, 15, 'שארטר אורך'); near(dims('gothic')[2], 105, 10, 'שארטר גובה מגדל');
near(dims('sanaa')[2], 53, 0.5, 'המוזיאון החדש גובה'); near(dims('sanaa')[0], 21.3, 0.4, 'המוזיאון החדש רוחב');
near(dims('corbu')[0], 19.4, 0.5, 'סבואה רוחב');
// ביתן ברצלונה לפי התוכנית: במה של 51.8 אריחים של 1.10 מ', וגובה קירות 3.10 מעל במה של 1.20.
near(dims('mies')[0], 57, 0.5, 'ביתן ברצלונה אורך'); near(dims('mies')[2], 4.55, 0.2, 'ביתן ברצלונה גובה');
// קאסה גילארדי לפי שרטוטי העבודה: מגרש של 10.00 על 35.00, וראש המעקה ב-‎+10.15.
near(dims('barragan')[0], 10, 0.1, 'גילארדי רוחב'); near(dims('barragan')[1], 35, 0.1, 'גילארדי עומק'); near(dims('barragan')[2], 10.15, 0.2, 'גילארדי גובה');
// המרחצאות בואלס לפי התוכנית: חזית של 58, עומק 33.6 עד קיר ההר.
near(dims('zumthor')[0], 58, 0.3, 'ואלס אורך'); near(dims('zumthor')[1], 33.6, 0.3, 'ואלס עומק');
// בניין האספה בדאקה לפי התוכנית והחתך: 160 על 190, והגוש המרכזי בגובה 155 רגל, 47.2 מ'.
near(dims('kahn')[0], 160, 2, 'דאקה רוחב'); near(dims('kahn')[1], 190, 2, 'דאקה אורך'); near(dims('kahn')[2], 47.2, 1.5, 'דאקה גובה');
// עיריית בוסטון לפי סרגל החתך: 99 מ' ועוד בליטת לשכת ראש העיר, רוחב 76, ומגדלי השירות עד 47.
near(dims('brutalism')[0], 102.9, 0.5, 'בוסטון אורך'); near(dims('brutalism')[1], 77, 0.5, 'בוסטון רוחב'); near(dims('brutalism')[2], 47, 0.5, 'בוסטון גובה');
// גוגנהיים בילבאו לפי התוכנית, בכיול של גלריית הסירה: 261 על 246 כולל בניין המשרדים, והאטריום בגובה 55.
near(dims('gehry')[0], 261.5, 2, 'בילבאו אורך'); near(dims('gehry')[1], 245.8, 2, 'בילבאו רוחב');
// מרכז היידר אלייב לפי סרגלי קנה המידה: 168 על 160, והשיא בגובה 74.
near(dims('hadid')[0], 168, 1, 'אלייב רוחב'); near(dims('hadid')[1], 160, 1, 'אלייב אורך'); near(dims('hadid')[2], 74, 1.5, 'אלייב גובה');
// שארטר לפי התוכנית של ויולה-לה-דוק: טרנספט של 64.6 מ', והמגדל הצפוני בגובה 113.
near(dims('gothic')[0], 64.6, 1, 'שארטר רוחב הטרנספט'); near(dims('gothic')[2], 113, 1, 'שארטר המגדל הצפוני'); near(dims('gehry')[2], 55, 1, 'בילבאו גובה');
{ const c = (t) => buildGeometry(t, [55, 50, 50, 50], '#aaa').dims; /* לה לאק לפי התוכנית: בית של 16.5, ועוד סככה של 2.5 ומבואה בקצה. העומק 4.4, ועוד המדרגות אל הגג. */ near(c('lelac')[0], 20.4, 0.5, 'לה לאק אורך'); near(c('lelac')[1], 5.95, 0.4, 'לה לאק רוחב'); /* הקבנון: חדר של 3.66, קירות של 0.12, וגגון משני הצדדים. */ near(c('cabanon')[0], 4.6, 0.4, 'הקבנון'); /* סבואה לפי רשת העמודים: 19.4 על 21.5. */ near(c('savoye')[0], 19.4, 0.3, 'סבואה רוחב'); near(c('savoye')[1], 21.5, 0.3, 'סבואה עומק'); } near(dims('zumthor')[0], 58, 4, 'ואלס אורך');
// בית הצבעים הרבים באולינתוס לפי תוכנית החפירה: כ-17 על 17 מ', ועם הכרכובים ואגף המטבח שבולט מערבה 18.4 על 17.6.
// בית המשורר הטרגי לפי התחריט, בכיול של 23.2 פיקסלים למטר: מגרש של כ-20 על 30 מ'.
near(dims('roman')[0], 19.8, 0.4, 'המשורר הטרגי רוחב'); near(dims('roman')[1], 30.5, 0.5, 'המשורר הטרגי אורך');
near(dims('renaissance')[0], 47.7, 0.4, 'רוטונדה רוחב'); near(dims('renaissance')[1], 47.7, 0.4, 'רוטונדה אורך'); near(dims('renaissance')[2], 25.0, 0.5, 'רוטונדה גובה');
near(dims('gothichouse')[0], 24.2, 0.4, 'בית גותי רוחב'); near(dims('gothichouse')[1], 33.8, 0.4, 'בית גותי אורך'); near(dims('gothichouse')[2], 16.2, 0.5, 'בית גותי גובה');
near(dims('greek')[0], 18.4, 0.3, 'אולינתוס רוחב'); near(dims('greek')[1], 17.6, 0.3, 'אולינתוס עומק');
// כלל אחד לכולם: כל מודל ממלא את משטח המדפסת, ונכנס אליו.
const { ENTRIES } = await import('../src/data.js');
const { prepare } = await import('../src/scale.js');
const { BED } = await import('../src/genome.js');
for (const e of prepare()) {
  const pl = buildPlate(e.type, e.dna), b = pl.plates[0].size;
  assert.ok(e.plate.area < pl.area * 0.6, `${e.uid}: הגרסה החסכונית לא חוסכת שטח`);
  assert.ok(pl.fits, `${e.uid}: לא נכנס למדפסת ב-1:${pl.ratio}, ${pl.plates.map((x) => x.size)}`);
  const fill = Math.max(Math.min(b[0], b[1]) / BED[0], Math.max(b[0], b[1]) / BED[1], b[2] / BED[2]);
  assert.ok(fill > 0.96, `${e.uid}: לא מנצל את המשטח, ${b}`);
  for (const x of pl.plates) assert.ok(Math.abs(x.geo.boundingBox.min.y) < 1e-6, `${e.uid}: הלוח לא על המשטח`);
  assert.equal(pl.plates.length, 1, `${e.uid}: כל החלקים צריכים להיות בקובץ אחד`);
  assert.ok(pl.person > 0, `${e.uid}: חסר אדם לקנה מידה`);
  assert.ok(e.en && e.titleEn, `${e.uid}: חסר שם באנגלית`);
}
// ביתן ברצלונה הוא עדיין גוש אטום בלי גג נפרד, ומסומן כך בגלריה. הבדיקה חלה על כל מודל שיש לו גג.
for (const it of ALL.filter((x) => x.key && buildGeometry(x.type, x.dna, '#aaa').hasRoof)) assert.ok(buildGeometry(it.type, it.dna, '#aaa', 5).geo.boundingBox.min.x < buildGeometry(it.type, it.dna, '#aaa').geo.boundingBox.min.x - 1, `${it.id}: הגג לא זז הצידה`);
// תקציב חומר: כלל שנשבר פעמיים הפך לבדיקה. כל מודל שנבנה משרטוטים נבנה קל מההתחלה,
// ובגודל החסכוני (צלע ארוכה של 180 מ"מ) הוא לא עובר 130 סמ"ק. מודל כבד מזה נכשל כאן, לפני המיזוג.
const cm3 = (geo) => { const dv = new DataView(toSTL(geo, 0, 1).buffer), n = dv.getUint32(80, true); let vol = 0; for (let i = 0; i < n; i++) { const o = 84 + i * 50 + 12, q = []; for (let k = 0; k < 9; k++) q.push(dv.getFloat32(o + k * 4, true)); vol += (q[0] * (q[4] * q[8] - q[5] * q[7]) - q[1] * (q[3] * q[8] - q[5] * q[6]) + q[2] * (q[3] * q[7] - q[4] * q[6])) / 6; } return Math.abs(vol) / 1000; };
// משפחות קנה מידה: כל מודל נכנס למדפסת בקנה המידה של המשפחה שלו, וקנה המידה של משפחה לא קטן מהנדרש.
{
  const own = ENTRIES.map((e) => ({ e, r: buildPlate(e.type, e.dna, 0, 250).two, f: familyOf(e.type, e.dna) }));
  for (const { e, r, f } of own) { assert.ok(r <= f.ratio, `${e.titleEn}: צריך 1:${r}, והמשפחה היא 1:${f.ratio}`); assert.ok(plateFor(e.type, e.dna, 0).fits, `${e.titleEn}: לא נכנס למדפסת בקנה המידה של המשפחה`); }
  for (const f of FAMILIES) { const m = Math.max(...own.filter((x) => x.f === f).map((x) => x.r)); assert.ok(m > f.ratio * 0.9, `משפחת ${f.name}: קנה המידה 1:${f.ratio} קטן מדי, הבניין הגדול צריך רק 1:${m}`); }
}
// עץ לא מרחף: מתחת לכל גזע, בכל מודל, יש משטח שהוא עומד עליו. נוסף אחרי שעץ בבית המפל נמצא באוויר בתוכנת ההדפסה.
{
  const THREE = await import('three');
  for (const e of ENTRIES) {
    const ps = buildParts(e.type, e.dna).map((p) => ({ c: p.c, g: p.g || new THREE.BoxGeometry(...p.s).applyMatrix4(p.m) })), T = [];
    for (const p of ps) { if (p.c === 'trunk') continue; const q = p.g.index ? p.g.toNonIndexed() : p.g, a = q.attributes.position.array; for (let i = 0; i < a.length; i += 9) T.push([new THREE.Vector3(a[i], a[i + 1], a[i + 2]), new THREE.Vector3(a[i + 3], a[i + 4], a[i + 5]), new THREE.Vector3(a[i + 6], a[i + 7], a[i + 8])]); }
    const ray = new THREE.Ray(), hit = new THREE.Vector3();
    for (const p of ps.filter((x) => x.c === 'trunk')) {
      p.g.computeBoundingBox();
      const b = p.g.boundingBox, from = new THREE.Vector3((b.min.x + b.max.x) / 2, b.min.y + 0.6, (b.min.z + b.max.z) / 2);
      ray.set(from, new THREE.Vector3(0, -1, 0));
      let gap = Infinity;
      for (const [A, B, C] of T) if (ray.intersectTriangle(A, B, C, false, hit)) gap = Math.min(gap, from.y - hit.y - 0.6);
      assert.ok(gap < 0.1, `${e.titleEn}: עץ מרחף ${gap.toFixed(1)} מ' מעל הקרקע`);
    }
  }
}
// בתים שלוחים או מורמים מודפסים בחלקים שטוחים שמתלבשים זה על זה, ולא עם לוחות שתלויים באוויר. מספר החלקים הנפרדים נשמר כאן.
for (const [name, n] of [['Villa Savoye', 2], ['Farnsworth House', 2], ['Robie House', 3], ['Fallingwater', 3], ['House of Many Colors', 3], ['House of the Tragic Poet', 3], ['Villa La Rotonda', 3], ["Merchant's House, Cordes", 3], ['Red House', 3], ['Dwelling House, Tokyo', 3], ['Courtyard House, Beijing', 1], ['House of Gamal al-Din al-Dhahabi', 2], ['Dar Demana, Fes', 2]]) {
  const e = ENTRIES.find((x) => x.titleEn === name), f = plateFor(e.type, e.dna, 0);
  assert.equal(buildPlate(e.type, e.dna, 0, 180).loose, n, `${name}: מספר החלקים הנפרדים השתנה`);
  assert.equal(buildPlate(e.type, e.dna, 0, 180).plates.length, 1, `${name}: בגודל החסכוני הכול בקובץ אחד`);
  assert.ok(f.fits && f.plates.every((p) => Math.abs(p.geo.boundingBox.min.y) < 1e-6), `${name}: כל מגש בקנה המידה האחיד נכנס למדפסת ומונח על המשטח`);
}
// וילה סבואה בשלושה חלקים: הקרקע והעמודים, הקופסה והגג. הקופסה לא מרחפת מעל העמודים בקובץ ההדפסה, אלא מודפסת על תחתית שטוחה.
{
  const sv = ENTRIES.find((e) => e.titleEn === 'Villa Savoye'), ps = buildParts(sv.type, sv.dna), yOf = (part, f) => f(...ps.filter((p) => p.part === part).map((p) => { const g = p.g; g.computeBoundingBox(); return f === Math.min ? g.boundingBox.min.y : g.boundingBox.max.y; }));
  assert.equal(buildPlate(sv.type, sv.dna, 0, 180).loose, 2, 'וילה סבואה: צריכים להיות שלושה חלקים');
  assert.ok(yOf('mid', Math.min) > 2.5, 'וילה סבואה: הקופסה מתחילה מעל העמודים');
}
for (const e of ENTRIES) { const pl = buildPlate(e.type, e.dna, 0, 180); if (pl.hasRoof) { const c = cm3(pl.plates[0].geo); assert.ok(c <= 130, `${e.titleEn}: ${c.toFixed(0)} סמ"ק, מעל תקציב החומר של 130`); } }
// אין גוף שמודפס באוויר: כל גוף בקובץ ההדפסה נוגע במשטח, או נשען על גוף שנוגע בו. נבדק על הקובץ עצמו, בשני הגדלים ובקנה המידה המשפחתי.
function floating(geo) {
  const q = geo.index ? geo.toNonIndexed() : geo, a = q.attributes.position.array, par = new Map();
  const find = (x) => { let r = x; while (par.get(r) !== r) r = par.get(r); while (par.get(x) !== r) { const n = par.get(x); par.set(x, r); x = n; } return r; };
  const key = (i) => `${Math.round(a[i] * 50)},${Math.round(a[i + 1] * 50)},${Math.round(a[i + 2] * 50)}`;
  for (let i = 0; i < a.length; i += 9) { const ks = [key(i), key(i + 3), key(i + 6)]; for (const k of ks) if (!par.has(k)) par.set(k, k); par.set(find(ks[1]), find(ks[0])); par.set(find(ks[2]), find(ks[0])); }
  const sh = new Map();
  for (let i = 0; i < a.length; i += 3) { const r = find(key(i)); let b = sh.get(r); if (!b) sh.set(r, (b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9])); for (let j = 0; j < 3; j++) { b[j] = Math.min(b[j], a[i + j]); b[j + 3] = Math.max(b[j + 3], a[i + j]); } }
  const S = [...sh.values()], ok = S.map((b) => b[1] < 0.06), e = 0.06;
  const touch = (p, r) => p[0] <= r[3] + e && r[0] <= p[3] + e && p[1] <= r[4] + e && r[1] <= p[4] + e && p[2] <= r[5] + e && r[2] <= p[5] + e;
  for (let ch = true; ch;) { ch = false; for (let i = 0; i < S.length; i++) if (!ok[i]) for (let j = 0; j < S.length; j++) if (ok[j] && touch(S[i], S[j])) { ok[i] = ch = true; break; } }
  return S.filter((_, i) => !ok[i]);
}
for (const e of ENTRIES) for (const r of [0, familyOf(e.type, e.dna).ratio || 0]) buildPlate(e.type, e.dna, r, 250).plates.forEach((p, i) => { const f = floating(p.geo); assert.equal(f.length, 0, `${e.titleEn}, מגש ${i + 1}: ${f.length} גופים מודפסים באוויר, הנמוך בגובה ${f.length ? Math.min(...f.map((b) => b[1])).toFixed(2) : 0} מ"מ`); });
// עובי בטוח להדפסה, בקנה המידה המשפחתי: עמוד עומד לא דק מ-1.9 מ"מ, וקיר עומד לא דק מ-1.15 מ"מ. חל על המודלים שעברו עיבוי; כל מודל חדש נכנס לרשימה.
const SAFE = ['Courtyard House, Beijing', 'Dar Demana, Fes', 'Fallingwater'];
for (const name of SAFE) {
  const e = ENTRIES.find((x) => x.titleEn === name), k = 1000 / familyOf(e.type, e.dna).ratio;
  for (const p of buildParts(e.type, e.dna)) {
    if (!p.g || ['rock', 'water', 'ground', 'floor'].includes(p.c)) continue; // מדרגות, ותאי קרקע, סלע ומים: צמודים זה לזה, ולכן אינם קיר עומד
    p.g.computeBoundingBox(); const b = p.g.boundingBox, a = Math.min(b.max.x - b.min.x, b.max.z - b.min.z) * k, w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) * k, h = (b.max.y - b.min.y) * k;
    assert.ok(!(w < 1.9 && h > 2.5 * a), `${name}: עמוד דק מדי להדפסה, ${a.toFixed(1)} על ${w.toFixed(1)} מ"מ בגובה ${h.toFixed(0)}`);
    assert.ok(!(a < 1.15 && h > 3 * a && w > 2), `${name}: קיר דק מדי להדפסה, ${a.toFixed(2)} מ"מ בגובה ${h.toFixed(0)}`);
  }
}
console.log('  ' + ENTRIES.map((e) => `${e.titleEn} 1:${e.plate.ratio}`).join(', '));
console.log(`עבר: ${ALL.length} מודלים שונים, ${checked} מודלים, ארבעה מכוונים פעילים בכל אחת.`);

// ההשוואות: כל זוג מצביע על שני מודלים קיימים ועל תיק קיים, ולשני המודלים גנום שונה. אחרת ההשוואה ריקה.
{ const d = await import('../src/data.js'); const keys = d.KINDS.map((k) => k.key);
  for (const p of d.PAIRS) { const A = d.ENTRIES.find((e) => e.uid === p.a), B = d.ENTRIES.find((e) => e.uid === p.b);
    assert.ok(A && B, `השוואה עם מודל שלא קיים: ${p.a} מול ${p.b}`); assert.ok(keys.includes(p.kind) && p.q && p.story, `השוואה בלי תיק או שאלה: ${p.a}`);
    assert.ok(d.similarity(A.dna, B.dna) < 100, `גנום זהה בהשוואה ${p.a} מול ${p.b}`); } }

// מדידת הפתח מתוך המודל: בית זכוכית פתוח בהרבה מקופסת בטון, והתוצאה תמיד אחוז תקין
const { aperture } = await import('../src/measure.js');
{
  const ap = (name) => { const e = ENTRIES.find((x) => x.titleEn === name); return aperture(buildParts(e.type, e.dna)).pct; };
  assert.ok(ap('Farnsworth House') >= 40, 'בית פרנסוורת אמור להיות פתוח');
  assert.ok(ap('Azuma House') <= 10, 'בית אזומה אמור להיות סגור');
  for (const e of ENTRIES) { const r = aperture(buildParts(e.type, e.dna)); assert.ok(r.pct >= 0 && r.pct <= 100 && r.by.length === 4, e.titleEn); }
  console.log('מדידת הפתח תקינה');
}
