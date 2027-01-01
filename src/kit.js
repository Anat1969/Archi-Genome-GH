// ערכת הבנייה: גופים גיאומטריים אמיתיים, במטרים. אין כאן DOM.
import * as THREE from 'three';

export const frame = (x = 0, y = 0, z = 0, rot = 0, tilt = 0) =>
  new THREE.Matrix4()
    .makeTranslation(x, y, z)
    .multiply(new THREE.Matrix4().makeRotationY(rot))
    .multiply(new THREE.Matrix4().makeRotationZ(tilt));
const ID = new THREE.Matrix4();

export const rand = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

function clean(g) {
  if (g.index) {
    const n = g.toNonIndexed();
    g.dispose();
    g = n;
  }
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}

export class Builder {
  constructor(d) {
    this.d = d;
    this.parts = [];
    this.cur = 'body'; // החלק הנוכחי: גוף, גג או פנים. כך אפשר להרים גג ולהדפיס בנפרד.
  }
  add(g, c = 'mat', F = ID) {
    g = clean(g);
    g.applyMatrix4(F);
    this.parts.push({ g, c, part: this.cur, up: this.cur === 'roof' && !!this.roofUp });
  }
  // עץ: גזע, וצמרת שמתרחבת ואז מתחדדת. הצורה מודפסת בלי תמיכות.
  tree(x, z, h = 5, y0 = 0) {
    const r = h * 0.24;
    this.cyl(x, y0, z, h * 0.04 + 0.08, h * 0.42, 'trunk', { seg: 8, top: h * 0.03 + 0.06 });
    this.cyl(x, y0 + h * 0.3, z, r * 0.3, h * 0.25, 'green', { seg: 9, top: r });
    this.cyl(x, y0 + h * 0.55, z, r, h * 0.3, 'green', { seg: 9, top: r * 0.72 });
    this.cyl(x + r * 0.15, y0 + h * 0.85, z - r * 0.1, r * 0.72, h * 0.15, 'green', { seg: 9, top: r * 0.2 });
  }
  // מדרגות מלאות: עולות לאורך ציר x המקומי. כל מדרגה נשענת על הקרקע, ולכן מודפסת בלי תמיכות.
  stairs(x, y, z, rot, n, rise, run, width, c = 'floor') {
    const F = frame(x, y, z, rot);
    for (let k = 0; k < n; k++) this.box((k + 0.5) * run, ((k + 1) * rise) / 2, 0, run, (k + 1) * rise, width, c, F);
  }
  // גוף סיבוב: חתך סגור של [רדיוס, גובה] שמסתובב סביב ציר אנכי. לתופים ולטבעות.
  lathe(pts, cx, cz, c, seg = 48) {
    const g = new THREE.LatheGeometry([...pts, pts[0]].map(([r, y]) => new THREE.Vector2(r, y)), seg);
    g.translate(cx, 0, cz);
    this.add(g, c);
  }
  box(cx, cy, cz, sx, sy, sz, c, F) {
    if (sx < 0.01 || sy < 0.01 || sz < 0.01) return;
    const g = new THREE.BoxGeometry(sx, sy, sz);
    g.translate(cx, cy, cz);
    this.add(g, c, F);
  }
  // קופסה לפי גבולות: x1..x2, y1..y2, z1..z2
  bx(x1, x2, y1, y2, z1, z2, c, F) {
    this.box((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, x2 - x1, y2 - y1, z2 - z1, c, F);
  }
  cyl(cx, y0, cz, r, h, c, o = {}) {
    const g = new THREE.CylinderGeometry(o.top ?? r, r, h, o.seg || 28, 1, false, o.start || 0, o.len || Math.PI * 2);
    g.translate(cx, y0 + h / 2, cz);
    this.add(g, c, o.F);
  }
  sphere(cx, cy, cz, r, c, sy = 1) {
    const g = new THREE.SphereGeometry(r, 18, 12);
    g.scale(1, sy, 1);
    g.translate(cx, cy, cz);
    this.add(g, c);
  }
  // קיר עם פתחים חתוכים באמת. הקיר לאורך ציר x המקומי. u: מרחק ממרכז הקיר, v: גובה תחתית הפתח.
  wall(o) {
    const { len, h, t = 0.4, holes = [] } = o;
    if (len < 0.05 || h < 0.05) return;
    const s = new THREE.Shape();
    s.moveTo(-len / 2, 0); s.lineTo(len / 2, 0); s.lineTo(len / 2, h); s.lineTo(-len / 2, h); s.closePath();
    const m = 0.08, cuts = [];
    for (const q of holes) {
      const p = new THREE.Path();
      if (q.r) {
        const r = Math.min(q.r, len / 2 - m, h / 2 - m);
        if (r < 0.1) continue;
        const cu = Math.max(-len / 2 + r + m, Math.min(len / 2 - r - m, q.u || 0)), cv = Math.max(r + m, Math.min(h - r - m, q.v));
        p.absarc(cu, cv, r, 0, Math.PI * 2, true);
        cuts.push((y) => (Math.abs(y - cv) < r ? [cu - Math.sqrt(r * r - (y - cv) ** 2), cu + Math.sqrt(r * r - (y - cv) ** 2)] : null));
      } else {
        const w = Math.min(q.w, len - 2 * m);
        const u1 = Math.max(-len / 2 + m, Math.min(len / 2 - m - w, (q.u || 0) - w / 2)), u2 = u1 + w;
        const v1 = Math.max(m, q.v), v2 = Math.min(h - m, q.v + q.h);
        if (w < 0.05 || v2 - v1 < 0.05) continue;
        cuts.push((y) => (y > v1 - 0.2 && y < v2 + 0.2 ? [u1, u2] : null));
        if (q.tri) {
          p.moveTo(u1, v1); p.lineTo(u2, v1); p.lineTo((u1 + u2) / 2, v2);
        } else if (q.arch) {
          const sp = Math.max(v1, v2 - w * 0.9), uc = (u1 + u2) / 2;
          p.moveTo(u1, v1); p.lineTo(u2, v1); p.lineTo(u2, sp);
          p.quadraticCurveTo(u2, sp + (v2 - sp) * 0.6, uc, v2);
          p.quadraticCurveTo(u1, sp + (v2 - sp) * 0.6, u1, sp);
        } else {
          p.moveTo(u1, v1); p.lineTo(u2, v1); p.lineTo(u2, v2); p.lineTo(u1, v2);
        }
        p.closePath();
      }
      s.holes.push(p);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 10 });
    g.translate(0, 0, -t / 2);
    const F = (o.F || ID).clone().multiply(frame(o.x, o.y, o.z, o.rot));
    this.add(g, o.c, F);
    // פסי חומר: רצועות בולטות על פני הקיר, שנעצרות בפתחים.
    const bd = o.bands;
    if (bd && bd.n > 0) {
      const bh = bd.h || 0.25;
      for (let k = 0; k < bd.n; k++) {
        const y = (h * (k + 0.5)) / bd.n;
        let segs = [[-len / 2, len / 2]];
        for (const cut of cuts) {
          const r = cut(y);
          if (!r) continue;
          segs = segs.flatMap(([p1, p2]) => (r[1] <= p1 || r[0] >= p2 ? [[p1, p2]] : [[p1, r[0] - 0.15], [r[1] + 0.15, p2]].filter(([q1, q2]) => q2 - q1 > 0.3)));
        }
        for (const [p1, p2] of segs) this.box((p1 + p2) / 2, y, t / 2 + bd.e / 2, p2 - p1, bh, bd.e, bd.c || o.c, F);
      }
    }
  }
  // קיר מעוקל: קשת עבה בתוכנית. הזווית נמדדת מציר x לכיוון z.
  arc(cx, cz, r, a0, a1, t, y0, h, c) {
    const n = Math.max(6, Math.round(Math.abs(a1 - a0) * 8)), pts = [];
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push([cx + Math.cos(a) * (r + t / 2), cz + Math.sin(a) * (r + t / 2)]); }
    for (let i = n; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / n; pts.push([cx + Math.cos(a) * (r - t / 2), cz + Math.sin(a) * (r - t / 2)]); }
    this.prism(pts, y0, h, c);
  }
  // מנסרה אנכית מעל תוכנית: pts הם נקודות [x, z].
  prism(pts, y0, h, c, holes = [], F) {
    const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
    // חור חייב להקיף בכיוון הפוך מהמתאר. אחרת דפנות החור נבנות הפוכות, ותוכנת ההדפסה עלולה למלא אותו.
    const turn = (p) => p.reduce((t, [x, z], i) => t + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * z, 0), dir = Math.sign(turn(pts));
    for (const h0 of holes) { const hp = Math.sign(turn(h0)) === dir ? h0.slice().reverse() : h0; s.holes.push(new THREE.Path(hp.map(([x, z]) => new THREE.Vector2(x, -z)))); }
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 12 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, y0, 0);
    this.add(g, c, F);
  }
  // חתך [u, v] שנמשך לאורך ציר z המקומי: גגות משופעים, קשתות, תומכות.
  // גוף קמור בין שני חתכים של נקודות במרחב. הכיוון נקבע כאן, כך שהנפח תמיד חיובי.
  hull(r0, r1, c) {
    const n = [0, 0, 0], cen = (r) => r.reduce((t, p) => [t[0] + p[0], t[1] + p[1], t[2] + p[2]], [0, 0, 0]);
    r0.forEach((p, i) => { const q = r0[(i + 1) % r0.length]; n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]); });
    const c0 = cen(r0), c1 = cen(r1), flip = n[0] * (c1[0] - c0[0]) + n[1] * (c1[1] - c0[1]) + n[2] * (c1[2] - c0[2]) > 0;
    this.loft(flip ? [r0.slice().reverse(), r1.slice().reverse()] : [r0, r1], c);
  }
  profile(pts, len, c, F) {
    const s = new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v)));
    const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
    g.translate(0, 0, -len / 2);
    this.add(g, c, F);
  }
  // גוף מעוקל: טבעות סגורות שנמתחות זו אל זו, עם מכסים.
  loft(rings, c) {
    const n = rings[0].length, pos = [], idx = [];
    rings.forEach((r) => r.forEach((p) => pos.push(p[0], p[1], p[2])));
    for (let i = 0; i < rings.length - 1; i++)
      for (let j = 0; j < n; j++) {
        const a = i * n + j, b = (i + 1) * n + j, c2 = i * n + ((j + 1) % n), d = (i + 1) * n + ((j + 1) % n);
        idx.push(a, b, c2, c2, b, d);
      }
    for (const [ri, flip] of [[0, true], [rings.length - 1, false]]) {
      const r = rings[ri], cen = r.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n, s[2] + p[2] / n], [0, 0, 0]);
      const ci = pos.length / 3;
      pos.push(...cen);
      for (let j = 0; j < n; j++) {
        const a = ri * n + j, b = ri * n + ((j + 1) % n);
        flip ? idx.push(ci, a, b) : idx.push(ci, b, a);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    this.add(g, c);
  }
  // משטח גובה y = fn(x, z), סגור מלמטה. pick(x, z, slope) בוחר צבע לכל משולש.
  field(fn, x0, x1, z0, z1, nx, nz, pick) {
    const P = (i, j) => {
      const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz;
      const edge = i === 0 || j === 0 || i === nx || j === nz;
      return [x, edge ? 0 : Math.max(0, fn(x, z)), z];
    };
    const pos = [], idx = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) pos.push(...P(i, j));
    const at = (i, j) => j * (nx + 1) + i;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) idx.push(at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const flat = g.toNonIndexed(), p = flat.attributes.position, nr = flat.attributes.normal;
    const out = {};
    for (let t = 0; t < p.count; t += 3) {
      const cx = (p.getX(t) + p.getX(t + 1) + p.getX(t + 2)) / 3, cy = (p.getY(t) + p.getY(t + 1) + p.getY(t + 2)) / 3, cz = (p.getZ(t) + p.getZ(t + 1) + p.getZ(t + 2)) / 3;
      const ny = (nr.getY(t) + nr.getY(t + 1) + nr.getY(t + 2)) / 3;
      const key = pick(cx, cy, cz, ny);
      const o = (out[key] ||= { p: [], n: [] });
      for (let k = t; k < t + 3; k++) { o.p.push(p.getX(k), p.getY(k), p.getZ(k)); o.n.push(nr.getX(k), nr.getY(k), nr.getZ(k)); }
    }
    for (const [key, o] of Object.entries(out)) {
      const q = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3));
      q.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3));
      this.parts.push({ g: q, c: key, part: this.cur });
    }
    g.dispose(); flat.dispose();

  }
  // חדר: ארבעה קירות עם פתחים, ליבה כהה מאחוריהם, וגג. holes: f חזית (+z), b אחור, r ימין (+x), l שמאל.
  room(o) {
    const { w, d, h, t = 0.4, holes = {}, c } = o;
    const F = (o.F || ID).clone().multiply(frame(o.x, o.y, o.z, o.rot));
    if (o.core !== false) this.box(0, h / 2, 0, w - 1.8 * t, h - 0.1, d - 1.8 * t, o.core || 'glass', F);
    this.wall({ z: d / 2 - t / 2, len: w, h, t, holes: holes.f, c, F, bands: o.bands });
    this.wall({ z: -d / 2 + t / 2, rot: Math.PI, len: w, h, t, holes: holes.b, c, F, bands: o.bands });
    this.wall({ x: w / 2 - t / 2, rot: Math.PI / 2, len: d, h, t, holes: holes.r, c, F, bands: o.bands });
    this.wall({ x: -w / 2 + t / 2, rot: -Math.PI / 2, len: d, h, t, holes: holes.l, c, F, bands: o.bands });
    if (o.roof) this.lid(0, h, 0, w + (o.eave || 0) * 2, o.roof, d + (o.eave || 0) * 2, t, o.roofC || c, F);
  }
  // גג נשלף: לוח, ומתחתיו שקע שנכנס בין הקירות ומחזיק את הגג במקום.
  lid(cx, y, cz, w, th, d, t, c, F) {
    const keep = this.cur;
    this.cur = 'roof';
    this.box(cx, y + th / 2, cz, w, th, d, c, F);
    this.box(cx, y - 0.2, cz, w - 2 * t - 0.14, 0.4, d - 2 * t - 0.14, c, F);
    this.cur = keep;
  }
  // שכבות אבן: נדבכים שנסוגים לסירוגין. e: עומק התבליט.
  courses(x1, x2, y1, y2, z1, z2, n, e, c) {
    const hh = (y2 - y1) / n;
    for (let k = 0; k < n; k++) {
      const q = k % 2 ? e : 0;
      this.bx(x1 + q, x2 - q, y1 + k * hh, y1 + (k + 1) * hh, z1 + q, z2 - q, c);
    }
  }
}

// שורת פתחים שווים לאורך קיר.
export const row = (n, span, o) => Array.from({ length: n }, (_, i) => ({ ...o, u: -span / 2 + (span * (i + 0.5)) / n }));

// חתך של גג חלול, כרשימת רצועות קמורות: מעל כל תעלה תקרה בשיפוע של 45 מעלות, ובין התעלות צלעות דקות.
// e המרחק מהמרזב פנימה, עד E. הגג מודפס על תחתית שטוחה, בלי תמיכות.
export const saw = (E, e0, tn, skin, fin, eS, xm, mn = 0.5) => {
  const top = (e) => e0 + tn * e, Q = [[[0, 0], [eS, 0], [eS, top(eS)], [0, top(0)]]];
  let e = eS;
  while (E - fin - e > mn * 1.6) {
    let x = Math.min(xm, E - fin - e), y0 = top(e + x) - skin - x;
    if (y0 < 0) { x = Math.min(x, (top(e) - skin) / (1 - tn)); y0 = 0; }
    if (x < mn) { Q.push([[e, 0], [e + mn, 0], [e + mn, top(e + mn)], [e, top(e)]]); e += mn; continue; }
    Q.push([[e, y0], [e + x, y0 + x], [e + x, top(e + x)], [e, top(e)]]);
    Q.push([[e + x, 0], [e + x + fin, 0], [e + x + fin, top(e + x + fin)], [e + x, top(e + x)]]);
    e += x + fin;
  }
  if (E - e > 1e-6) Q.push([[e, 0], [E, 0], [E, top(E)], [e, top(e)]]);
  return Q;
};
