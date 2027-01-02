// מדידת הפתח מתוך המודל עצמו: איזה חלק מהחזיתות הוא זכוכית או פתח פתוח.
// מביטים על הבניין מארבעת הצדדים, בקרניים אופקיות על רשת צפופה, ובודקים במה כל קרן פוגעת ראשונה.
// זכוכית נספרת כפתח. קיר שנמצא עמוק מאחורי המשטחים שמשני צדיו נספר כפתח (הקרן עברה דרך פתח או בין עמודים).
// גגות ורצפות אינם חזית ואינם נספרים. סביבה (קרקע, מים, סלע, עצים) אינה נספרת ואינה מסתירה.
import * as THREE from 'three';
const ENVC = new Set(['ground', 'base', 'water', 'rock', 'green', 'trunk']);
const OPENC = new Set(['glass', 'glow']);
const REACH = 2.5, DEEP = 0.6; // מטרים: עד איזה מרחק מחפשים משטח קרוב יותר, וכמה עמוק נחשב פתח

export function aperture(parts) {
  const tris = []; // לכל משולש: תשע קואורדינטות וסוג
  const bb = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const p of parts) {
    if (ENVC.has(p.c)) continue;
    let g = p.g, own = false;
    if (!g) { g = new THREE.BoxGeometry(...p.s).toNonIndexed(); g.applyMatrix4(p.m); own = true; } else if (g.index) { g = g.toNonIndexed(); own = true; }
    const a = g.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) for (let k = 0; k < 3; k++) { if (a[i + k] < bb[k]) bb[k] = a[i + k]; if (a[i + k] > bb[k + 3]) bb[k + 3] = a[i + k]; }
    tris.push([a.slice(), OPENC.has(p.c) ? 2 : 1]);
    if (own) g.dispose();
  }
  if (!tris.length) return { pct: 0, by: [0, 0, 0, 0] };
  const span = Math.max(bb[3] - bb[0], bb[5] - bb[2], bb[4] - bb[1]), cell = Math.min(0.6, Math.max(0.06, span / 380));
  const R = Math.max(2, Math.round(REACH / cell)), H = Math.max(1, Math.ceil((bb[4] - bb[1]) / cell));
  let open = 0, fac = 0;
  const by = [];
  for (let dir = 0; dir < 4; dir++) {
    const ax = dir < 2 ? 0 : 2, ux = dir < 2 ? 2 : 0, sgn = dir % 2 ? -1 : 1; // ציר המבט, הציר האופקי של התמונה, וכיוון המבט
    const u0 = bb[ux], W = Math.max(1, Math.ceil((bb[ux + 3] - u0) / cell)), N = W * H;
    const D = new Float32Array(N).fill(Infinity), C = new Uint8Array(N);
    for (const [a, kind] of tris) for (let i = 0; i < a.length; i += 9) {
      const u1 = (a[i + ux] - u0) / cell, v1 = (a[i + 1] - bb[1]) / cell, d1 = sgn * a[i + ax];
      const u2 = (a[i + 3 + ux] - u0) / cell, v2 = (a[i + 4] - bb[1]) / cell, d2 = sgn * a[i + 3 + ax];
      const u3 = (a[i + 6 + ux] - u0) / cell, v3 = (a[i + 7] - bb[1]) / cell, d3 = sgn * a[i + 6 + ax];
      const area = (u2 - u1) * (v3 - v1) - (u3 - u1) * (v2 - v1);
      if (Math.abs(area) < 1e-6) continue; // משולש שנראה מהצד
      // הנורמל: משטח אופקי (גג, רצפה) אינו חזית
      const ex = a[i + 3] - a[i], ey = a[i + 4] - a[i + 1], ez = a[i + 5] - a[i + 2], fx = a[i + 6] - a[i], fy = a[i + 7] - a[i + 1], fz = a[i + 8] - a[i + 2];
      const nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx, flat = Math.abs(ny) > 0.6 * Math.hypot(nx, ny, nz);
      const k = flat ? 3 : kind;
      const x0 = Math.max(0, Math.floor(Math.min(u1, u2, u3))), x1 = Math.min(W - 1, Math.floor(Math.max(u1, u2, u3)));
      const y0 = Math.max(0, Math.floor(Math.min(v1, v2, v3))), y1 = Math.min(H - 1, Math.floor(Math.max(v1, v2, v3)));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const pu = x + 0.5, pv = y + 0.5;
        const w1 = ((u2 - pu) * (v3 - pv) - (u3 - pu) * (v2 - pv)) / area, w2 = ((u3 - pu) * (v1 - pv) - (u1 - pu) * (v3 - pv)) / area, w3 = 1 - w1 - w2;
        if (w1 < 0 || w2 < 0 || w3 < 0) continue;
        const d = w1 * d1 + w2 * d2 + w3 * d3, c = y * W + x;
        if (d < D[c] - 1e-4 || (Math.abs(d - D[c]) <= 1e-4 && k === 2)) { D[c] = d; C[c] = k; }
      }
    }
    let o = 0, f = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = y * W + x, k = C[c];
      if (k === 3) continue;
      if (k === 2) { o++; f++; continue; }
      const lim = k ? D[c] - DEEP : Infinity; // לקרן שלא פגעה בדבר מספיק שיש משטח משני הצדדים
      let l = false, r = false, up = false, dn = false;
      for (let j = 1; j <= R && !l; j++) l = x - j >= 0 && D[c - j] < lim;
      for (let j = 1; j <= R && l && !r; j++) r = x + j < W && D[c + j] < lim;
      if (!(l && r)) {
        for (let j = 1; j <= R && !up; j++) up = y + j < H && D[c + j * W] < lim;
        for (let j = 1; j <= R && up && !dn; j++) dn = y - j >= 0 && D[c - j * W] < lim;
      }
      const hole = (l && r) || (up && dn);
      if (k) { f++; if (hole) o++; } else if (hole) { f++; o++; }
    }
    open += o; fac += f;
    by.push(f ? Math.round((100 * o) / f) : 0);
  }
  return { pct: fac ? Math.round((100 * open) / fac) : 0, by };
}
