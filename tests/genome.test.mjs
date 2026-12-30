// בדיקה: כל טיפולוגיה נבנית בכל קצוות המכוונים, והמכוונים באמת משנים את המודל.
import assert from 'node:assert/strict';
import { LIBRARY } from '../src/data.js';
import { buildGeometry, toSTL, buildParts } from '../src/genome.js';

const sig = (type, dna) => {
  const { geo } = buildGeometry(type, dna, '#aaaaaa');
  const p = geo.attributes.position.array, c = geo.attributes.color.array;
  let s = 0;
  for (let i = 0; i < p.length; i++) s += p[i] * ((i % 7) + 1) + c[i] * 3;
  return s;
};

let checked = 0;
for (const it of LIBRARY) {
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
console.log(`עבר: ${LIBRARY.length} טיפולוגיות, ${checked} מודלים, ארבעה מכוונים פעילים בכל אחת.`);
