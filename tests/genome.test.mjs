// בדיקה: כל טיפולוגיה נבנית בכל קצוות המכוונים, והמכוונים באמת משנים את המודל.
import assert from 'node:assert/strict';
import { LIBRARY } from '../src/data.js';
import { buildGeometry, toSTL, buildParts, buildPlate } from '../src/genome.js';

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
// קנה מידה: המידות הראשיות של פרויקטי העוגן המדודים, במטרים.
const dims = (id) => buildGeometry(LIBRARY.find((x) => x.id === id).type, LIBRARY.find((x) => x.id === id).dna, '#aaa').dims;
const near = (val, want, tol, msg) => assert.ok(Math.abs(val - want) <= tol, `${msg}: ${val.toFixed(1)} במקום ${want}`);
near(dims('ando')[2], 5.9, 0.4, 'כנסיית האור גובה'); near(dims('ando')[1], 17.7, 3, 'כנסיית האור אורך');
near(dims('gothic')[1], 130, 15, 'שארטר אורך'); near(dims('gothic')[2], 105, 10, 'שארטר גובה מגדל');
near(dims('sanaa')[2], 53, 6, 'המוזיאון החדש גובה');
near(dims('corbu')[0], 21.5, 2, 'סבואה רוחב'); near(dims('zumthor')[0], 58, 4, 'ואלס אורך');
// שני אוספים, שני קני מידה: כל פריט נכנס למשטח המדפסת בקנה המידה של האוסף שלו.
const { ENTRIES } = await import('../src/data.js');
const { classScales } = await import('../src/scale.js');
const sc = classScales();
for (const e of ENTRIES) {
  const pl = buildPlate(e.type, e.dna, sc[e.cls].ratio);
  assert.ok(pl.fits, `${e.uid}: לא נכנס למדפסת ב-1:${sc[e.cls].ratio}, ${pl.plates.map((x) => x.size)}`);
  for (const x of pl.plates) assert.ok(Math.abs(x.geo.boundingBox.min.y) < 1e-6, `${e.uid}: הלוח לא על המשטח`);
}
// האוסף נקבע לפי גודל בלבד: עד 30 מ' מבנה, מעל זה בניין.
const { SPLIT } = await import('../src/data.js');
for (const e of ENTRIES) assert.equal(e.cls, Math.max(...e.dims) <= SPLIT ? 'small' : 'large', `${e.uid}: האוסף לא תואם לגודל ${Math.max(...e.dims)}`);
for (const e of ENTRIES) assert.ok(e.en && e.titleEn, `${e.uid}: חסר שם באנגלית`);
for (const it of ALL.filter((x) => x.key)) assert.ok(buildGeometry(it.type, it.dna, '#aaa', 5).geo.boundingBox.min.x < buildGeometry(it.type, it.dna, '#aaa').geo.boundingBox.min.x - 1, `${it.id}: הגג לא זז הצידה`);
console.log(`  קני מידה: מבנים 1:${sc.small.ratio}, בניינים 1:${sc.large.ratio}`);
console.log(`עבר: ${ALL.length} מודלים שונים, ${checked} מודלים, ארבעה מכוונים פעילים בכל אחת.`);
