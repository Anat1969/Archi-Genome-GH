// הגנום התלת־ממדי: טיפולוגיה + ארבעה מכוונים = רשימת גופים.
// אין כאן DOM, כדי שאפשר יהיה לבדוק את המודל גם בלי דפדפן.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import { Builder as Kit } from './kit.js';
import * as ANDO from './ando.js';
import { savoye } from './savoye.js';
import { cabanon } from './cabanon.js';
import * as WRIGHT from './wright.js';
import { fallingwater } from './fallingwater.js';
import { robie } from './robie.js';
import { farnsworth } from './farnsworth.js';
import { lelac } from './lelac.js';
// מודלים מדויקים, במטרים, בלי מקדם קנה מידה.
const REAL = { ando: ANDO.light, azuma: ANDO.azuma, water: ANDO.water, savoye, lelac, cabanon, fallingwater, robie, guggenheim: WRIGHT.guggenheim, farnsworth };
const ENV = new Set(['water', 'ground', 'green', 'rock', 'trunk']); // סביבה: נכנסת למודל, לא למידות הבניין

const rand = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const ID = new THREE.Matrix4();
const frame = (x, y, z, rot = 0, tilt = 0) =>
  new THREE.Matrix4()
    .makeTranslation(x, y, z)
    .multiply(new THREE.Matrix4().makeRotationY(rot))
    .multiply(new THREE.Matrix4().makeRotationZ(tilt));

class Builder {
  constructor(d) {
    this.d = d;
    this.parts = [];
  }
  box(cx, cy, cz, sx, sy, sz, c = 'mat', F = ID) {
    if (sx < 0.02 || sy < 0.02 || sz < 0.02) return;
    this.parts.push({ s: [sx, sy, sz], m: F.clone().multiply(new THREE.Matrix4().makeTranslation(cx, cy, cz)), c });
  }
  // גוף בנוי: ליבה, קומות, עמודי חזית ושכבות חומר. כל המכוונים פועלים כאן.
  block(o) {
    const { a, l, m } = this.d;
    const { w, h, d } = o;
    const F = frame(o.x || 0, o.y || 0, o.z || 0, o.rot || 0, o.tilt || 0);
    const c = o.c || 'mat';
    const r = Math.min(0.08 + 0.4 * l, Math.min(w, d) * 0.22);
    if (o.win === false || a < 0.05) {
      this.box(0, h / 2, 0, w, h, d, c, F);
    } else {
      this.box(0, h / 2, 0, w - 2 * r, h - 0.04, d - 2 * r, 'glass', F);
      const nf = o.floors || Math.max(1, Math.round(h / 3));
      const fh = h / nf;
      const sh = Math.max(0.14, fh * (1 - 0.9 * a));
      for (let j = 0; j <= nf; j++) {
        const lo = Math.max(0, j * fh - sh / 2), hi = Math.min(h, j * fh + sh / 2);
        this.box(0, (lo + hi) / 2, 0, w, hi - lo, d, c, F);
      }
      for (const [L, alongX] of [[w, true], [d, false]]) {
        const nb = o.bays || Math.max(1, Math.round(L / 1.8));
        const pw = Math.max(0.16, (L / nb) * (1 - 0.92 * a));
        for (let i = 0; i <= nb; i++) {
          const p = -L / 2 + (i * L) / nb;
          const lo = Math.max(-L / 2, p - pw / 2), hi = Math.min(L / 2, p + pw / 2);
          for (const s of [-1, 1]) {
            if (alongX) this.box((lo + hi) / 2, h / 2, s * (d / 2 - r / 2), hi - lo, h, r, c, F);
            else this.box(s * (w / 2 - r / 2), h / 2, (lo + hi) / 2, r, h, hi - lo, c, F);
          }
        }
      }
    }
    const n = Math.round(m * (o.bands ?? Math.max(2, h / 1.1)));
    const e = 0.04 + 0.09 * m;
    for (let k = 0; k < n; k++) this.box(0, (h * (k + 0.5)) / n, 0, w + 2 * e, 0.1, d + 2 * e, c, F);
  }
}

const T = {
  // אנדו: קופסה, קיר אלכסוני, וצלב אור בחזית הקצה.
  ando(b) {
    const { v, l } = b.d;
    const W = 6.28, D = 18, H = 4.6 + 1.87 * v;
    const n = 1 + Math.round((1 - v) * 3), gap = 0.25 + 0.9 * (1 - v), seg = (D - (n - 1) * gap) / n;
    for (let i = 0; i < n; i++) b.block({ z: -D / 2 + seg / 2 + i * (seg + gap), w: W, h: H, d: seg, floors: 1 });
    const t = 0.45, g = 0.18 + 0.7 * l, hy = 0.62 * H, z = D / 2 + t / 2;
    b.box(0, H / 2, D / 2 + 0.04, W - 0.3, H - 0.3, 0.08, 'glow');
    for (const s of [-1, 1]) {
      const sx = W / 2 - g / 2;
      b.box(s * (g / 2 + sx / 2), (hy - g / 2) / 2, z, sx, hy - g / 2, t);
      b.box(s * (g / 2 + sx / 2), (hy + g / 2 + H) / 2, z, sx, H - hy - g / 2, t);
    }
    b.box(0, H * 0.4, 0, 0.35 + 0.3 * v, H * 0.8, 20, 'mat', frame(-W / 2 - 0.6, 0, 2, 0.26));
  },
  // קורבוזיה: קופסה על עמודים, חלון סרט, וגג פעיל.
  pilotis(b, tlv) {
    const { v } = b.d;
    const W = 10.75, D = tlv ? 5 : 9.5, H = tlv ? 8.4 : 3.6, y0 = 2.6 + (1 - v) * 0.8;
    const nx = 4, nz = tlv ? 3 : 4, cs = 0.14 + 0.2 * v;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++)
        b.box(-W / 2 + 0.6 + (i * (W - 1.2)) / (nx - 1), y0 / 2, -D / 2 + 0.6 + (j * (D - 1.2)) / (nz - 1), cs, y0, cs);
    b.block({ x: -W * 0.08, w: W * (0.25 + 0.5 * v), h: y0, d: D * (0.3 + 0.4 * v), floors: 1 });
    b.block({ y: y0, w: W, h: H, d: D, floors: tlv ? 3 : 1, bays: 5 });
    const top = y0 + H;
    if (!tlv) {
      b.box(1.5, top + 1.1, -2, 5, 2.2, 0.3);
      b.box(-2.2, top + 1.1, 1, 0.3, 2.2, 4);
      b.block({ x: 2.4, y: top, z: 2.2, w: 3, h: 2.4, d: 3, floors: 1, bands: 0 });
    } else {
      for (let f = 0; f < 3; f++) {
        const y = y0 + (f * H) / 3;
        b.box(-W / 4, y + 0.1, D / 2 + 0.7, W / 2, 0.2, 1.4);
        b.box(-W / 4, y + 0.6, D / 2 + 1.34, W / 2, 0.9, 0.12);
      }
      b.block({ x: W / 2 - 1.3, z: D / 2 + 0.3, w: 2.6, h: top + 1.5, d: 2.6, win: false });
      b.box(W / 2 - 1.3, (top + 1.5) / 2 + 0.6, D / 2 + 1.62, 0.3 + 0.5 * b.d.l, top - 0.6, 0.06, 'glow');
    }
  },
  tlv: (b) => T.pilotis(b, true),
  // מיס: במה, גג צף על עמודים דקים, וקירות חופשיים.
  pavilion(b) {
    const { v, a, l } = b.d;
    b.box(0, 0.4, 0, 17, 0.8, 10);
    const t = 0.25 + 0.5 * v, cs = 0.14 + 0.2 * v;
    b.box(1, 0.8 + 3.4 + t / 2, 0, 10 + 3 * l, t, 6.8 + 2.4 * l); // האור מעמיק את הצל של הגג
    for (const x of [-3.5, -0.5, 2.5, 5.5]) for (const z of [-2.6, 2.6]) b.box(x, 0.8 + 1.7, z, cs, 3.4, cs);
    const walls = [[2, -0.6, 7, 0], [-5.5, 2.2, 6, 0], [6.6, 0.5, 5, Math.PI / 2], [-2.5, -3.4, 8, 0], [0, 2.9, 5, 0], [-7.4, -1, 4, Math.PI / 2]];
    const n = 2 + Math.round((1 - a) * 4), th = 0.22 + 0.4 * v;
    walls.slice(0, n).forEach(([x, z, len, rot]) => b.block({ x, y: 0.8, z, w: len, h: 3.4, d: th, rot, win: false }));
    if (a > 0.3) b.box(1.5, 0.8 + 1.7, 1, 5.5, 3.36, 3.4, 'glass');
    b.box(-5.6, 0.83, -2.4, 4, 0.06, 3.4, 'glass');
  },
  // רייט: ליבת אבן, ומגשים שלוחים בכיוונים מתחלפים.
  terraces(b) {
    const { v } = b.d;
    const cw = 3 + 1.5 * v, t = 0.3 + 0.5 * v, ph = 0.5 + 0.7 * v;
    b.block({ x: -1, z: -1, w: cw, h: 10.5, d: cw, win: false });
    for (let i = 0; i < 3; i++) {
      const y = 2.5 + i * 2.7, dir = i % 2, L = 10.5 - i * 1.3, Wd = 5.6;
      const cx = dir ? 0 : 2.3, cz = dir ? 2.3 : 0, sx = dir ? Wd : L, sz = dir ? L : Wd;
      b.block({ x: cx * 0.35, y: y - 2.5, z: cz * 0.35, w: sx * 0.55, h: 2.5, d: sz * 0.55, floors: 1, bands: 0 });
      b.box(cx, y, cz, sx, t, sz);
      for (const s of [-1, 1]) {
        b.box(cx + (s * (sx - 0.2)) / 2, y + t / 2 + ph / 2, cz, 0.2, ph, sz);
        b.box(cx, y + t / 2 + ph / 2, cz + (s * (sz - 0.2)) / 2, sx, ph, 0.2);
      }
    }
  },
  // קאהן: גוש מרכזי, מגדלי פינה, ופתח ענק אחד בכל חזית.
  kahn(b) {
    const { v } = b.d;
    const h = 7 + 3 * v, gap = (1 - v) * 1.6, o = 4 + 1.6 + gap;
    b.block({ w: 8, h, d: 8, floors: 1, bays: 1 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.block({ x: sx * o, z: sz * o, w: 3.2, h: h + 1.5, d: 3.2, floors: 1, bays: 1 });
    for (const [x, z, w, d] of [[o + 0.4, 0, 2.4, 4], [-o - 0.4, 0, 2.4, 4], [0, o + 0.4, 4, 2.4], [0, -o - 0.4, 4, 2.4]])
      b.block({ x, z, w, h: h * 0.7, d, floors: 1, bays: 1 });
  },
  // ברוטליזם: קומות שמתרחבות כלפי מעלה, ושני מגדלי שירות.
  brut(b) {
    const { v } = b.d;
    for (let i = 0; i < 3; i++) b.block({ y: i * 3, w: 7 + i * 1.7, h: 3, d: 6 + i * 1.3, floors: 1 });
    const gap = (1 - v) * 1.5, tw = 1.8 + 1.4 * v;
    for (const s of [-1, 1]) b.block({ x: s * (5.2 + tw / 2 + gap), z: s * 1.5, w: tw, h: 11.5, d: tw, win: false });
  },
  // חדיד: מפלסים שמסתובבים ומשנים רוחב, בלי חזית אחת.
  twist(b) {
    const n = 7, fh = 1.5;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), k = i % 2 ? 0.45 + 0.55 * b.d.v : 1; // נפח נמוך: מפלסים לסירוגין מצטמקים
      b.block({
        x: 2.4 * Math.sin(t * 2.6), y: i * fh, rot: t * 1.5,
        w: 11 * (0.55 + 0.45 * Math.cos(t * 2.3)) * k, h: fh, d: 6 * (0.72 + 0.28 * Math.sin(t * 3.1)) * k,
        floors: 1, bands: 1,
      });
    }
  },
  // גרי: גופים מוטים שמתפזרים ככל שהנפח יורד.
  shards(b) {
    const { v } = b.d, R = rand(7);
    const spread = 1.4 + 3.6 * (1 - v), tilt = 0.05 + 0.32 * (1 - v);
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * Math.PI * 2 + R();
      const rr = i === 0 ? 0 : spread * (0.6 + 0.6 * R());
      b.block({
        x: Math.cos(ang) * rr, y: -0.4, z: Math.sin(ang) * rr, rot: R() * 3, tilt: (R() - 0.5) * 2 * tilt,
        w: 3 + 3 * R(), h: 4.5 + 5 * R(), d: 2.6 + 2.4 * R(), floors: 2,
      });
    }
  },
  // זומתור: מונוליט שסדקים צרים מחלקים, על מצע של אור.
  strata(b) {
    const { v, a, l } = b.d, R = rand(3);
    const W = 12, D = 9, nx = 2 + Math.round((1 - v) * 3), nz = 2 + Math.round((1 - v) * 2);
    const gap = 0.12 + 0.4 * a + 0.35 * l;
    b.box(0, 0.06, 0, W - 0.2, 0.12, D - 0.2, 'glow');
    const bw = (W - (nx - 1) * gap) / nx, bd = (D - (nz - 1) * gap) / nz;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++)
        b.block({ x: -W / 2 + bw / 2 + i * (bw + gap), z: -D / 2 + bd / 2 + j * (bd + gap), w: bw, h: 4.6 + R(), d: bd, win: false, bands: 9 });
  },
  // SANAA: קופסאות מוערמות, וההסטה גדלה ככל שהנפח יורד.
  stack(b) {
    const { v } = b.d, R = rand(11);
    let y = 0;
    for (let i = 0; i < 6; i++) {
      const h = 2.2 + 1.2 * R(), s = 0.2 + (1 - v) * 1.7;
      b.block({ x: (R() - 0.5) * 2 * s, y, z: (R() - 0.5) * 2 * s, w: 5.2 + 2.2 * R(), h, d: 5 + 2 * R(), floors: 1, bands: 2 });
      y += h;
    }
  },
  // באראגן: קירות צבע, מגדל, ושוקת מים.
  planes(b) {
    const { v, a } = b.d, th = 0.3 + 0.8 * v, slot = a * 1.4;
    const wall = (x, z, len, rot, h, c) => {
      const lo = h * 0.55 - slot / 2;
      b.block({ x, z, w: len, h: lo, d: th, rot, win: false, c });
      b.block({ x, y: lo + slot, z, w: len, h: h - lo - slot, d: th, rot, win: false, c });
      if (slot > 0.1) b.box(0, lo + slot / 2, 0, len - 0.2, slot, 0.08, 'glow', frame(x, 0, z, rot));
    };
    wall(0, -3, 13, 0, 6.5, 'c1');
    wall(-5, 1, 8, Math.PI / 2, 4.5, 'c2');
    wall(3.5, 2.5, 6, 0, 3.2, 'mat');
    b.block({ x: 4.5, z: -0.6, w: 3.4, h: 8.5, d: 3.4, floors: 2, bays: 1, c: 'c1' });
    b.box(-1, 0.25, 0.6, 6, 0.5, 1.6);
    b.box(-1, 0.52, 0.6, 5.6, 0.06, 1.2, 'glass');
  },
  // גותיקה: אולם, אגפים, תומכות, חוצה ושני מגדלים.
  nave(b) {
    const { v } = b.d, L = 16, nw = 4.6, nh = 8 + 2 * v;
    b.block({ w: nw, h: nh, d: L, floors: 1 });
    for (let k = 0; k < 3; k++) b.box(0, nh + 0.35 + k * 0.7, 0, nw * (1 - (k + 0.5) * 0.3), 0.7, L);
    for (const s of [-1, 1]) {
      b.block({ x: s * (nw / 2 + 1.2), w: 2.4, h: nh * 0.45, d: L, floors: 1, bands: 2 });
      for (let i = 0; i < 8; i++) b.box(s * (nw / 2 + 2.4 + 0.7), nh * 0.36, -L / 2 + 1 + (i * (L - 2)) / 7, 1.4, nh * 0.72, 0.35 + 0.4 * v);
      b.block({ x: s * 2.7, z: L / 2 + 1.3, w: 3, h: nh + 8, d: 3, floors: 4, bays: 1 });
      for (let k = 0; k < 4; k++) b.box(s * 2.7, nh + 8 + 1 + k * 2, L / 2 + 1.3, 2.4 - k * 0.6, 2, 2.4 - k * 0.6);
    }
    b.block({ z: -2, w: 14, h: nh, d: nw, floors: 1 });
    b.box(0, nh * 0.66, L / 2 + 0.05, 2.2, 2.2, 0.1, 'glow');
  },
};

export const TYPES = [...new Set([...Object.keys(T), ...Object.keys(REAL)])];

// קנה מידה: מיחידות התכנון למטרים, [רוחב, גובה, עומק], כך שהמודל במידות פרויקט העוגן.
const SCALE = {
  ando: [1, 1, 1], pilotis: [2, 1, 2], tlv: [2.4, 1.15, 2.4], pavilion: [3.1, 1, 1.7],
  terraces: [2.1, 0.95, 1.5], kahn: [6.5, 4.1, 6.5], brut: [5, 4, 5], twist: [10, 7, 10],
  shards: [9, 5.3, 9], strata: [4.8, 1, 3.8], stack: [3.1, 3.15, 4.8], planes: [0.77, 1.1, 2.4],
  nave: [4.4, 4.2, 6.85],
};
const NICE = [1, 2, 5, 10, 20, 50, 100];

// dna: ארבעה ערכים 0 עד 100, בסדר נפח, פתח, אור, חומריות.
export function buildParts(type, dna) {
  const [v, a, l, m] = dna.map((x) => Math.min(1, Math.max(0, x / 100)));
  if (REAL[type]) {
    const k = new Kit({ v, a, l, m });
    REAL[type](k);
    return k.parts;
  }
  const b = new Builder({ v, a, l, m });
  (T[type] || T.ando)(b);
  const S = new THREE.Matrix4().makeScale(...(SCALE[type] || [1, 1, 1]));
  b.parts.forEach((p) => p.m.premultiply(S));
  return b.parts;
}

const mix = (c1, c2, t) => new THREE.Color(c1).lerp(new THREE.Color(c2), t);

// גיאומטריה אחת, עם בסיס שמחבר את כל החלקים לגוף אחד להדפסה.
// lift: כמה מטרים להרים את הגג, כדי לראות את הפנים.
export function buildGeometry(type, dna, matColor = '#b0b0b0', lift = 0) {
  const parts = buildParts(type, dna);
  const m = dna[3] / 100;
  const palette = {
    mat: mix('#f4f3ef', matColor, 0.25 + 0.75 * m),
    c1: mix('#f4f3ef', '#e2849a', 0.4 + 0.6 * m),
    c2: mix('#f4f3ef', '#d98a3a', 0.4 + 0.6 * m),
    glass: new THREE.Color('#27313c'),
    glow: new THREE.Color('#ffd76a'),
    base: new THREE.Color('#e4e2dc'),
    water: new THREE.Color('#8fb9cc'), ground: new THREE.Color('#dcd9d1'), metal: new THREE.Color('#3a3d42'),
    floor: new THREE.Color('#cfccc4'), wood: new THREE.Color('#6b4f3a'),
    green: new THREE.Color('#8fa56f'), trunk: new THREE.Color('#7a5a3c'), rock: new THREE.Color('#8a857b'), white: new THREE.Color('#f6f5f1'),
  };
  const own = new THREE.Box3();
  const geos = parts.map((p) => {
    let g = p.g;
    if (!g) {
      g = new THREE.BoxGeometry(...p.s).toNonIndexed();
      g.deleteAttribute('uv');
      g.applyMatrix4(p.m);
    }
    paint(g, palette[p.c] || palette.mat);
    g.computeBoundingBox();
    if (!ENV.has(p.c)) own.union(g.boundingBox);
    return g;
  });
  const tmp = mergeGeometries(geos);
  tmp.computeBoundingBox();
  const bb = tmp.boundingBox;
  tmp.dispose();
  const span = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z);
  const pad = span * 0.05, bt = span * 0.02; // הבסיס יחסי לגודל: 2 מ"מ במודל של 100 מ"מ
  const low = Math.min(bb.min.y, 0) - bt; // גופים מוטים שוקעים בבסיס, לא מתחתיו
  const base = new THREE.BoxGeometry(bb.max.x - bb.min.x + 2 * pad, 0.001 * span - low, bb.max.z - bb.min.z + 2 * pad).toNonIndexed();
  base.deleteAttribute('uv');
  base.translate((bb.max.x + bb.min.x) / 2, (0.001 * span + low) / 2, (bb.max.z + bb.min.z) / 2);
  paint(base, palette.base);
  // הגג מונח בצד, מעט מעל הקרקע, כדי שהפנים ייראו מלמעלה
  if (lift) geos.forEach((g, i) => parts[i].part === 'roof' && g.translate(-(own.max.x - bb.min.x) - 2, lift * 0.3, (own.max.z - own.min.z) * 0.12));
  const geo = mergeGeometries([...geos, base]);
  geos.forEach((g) => g.dispose());
  // ממרכזים במישור, ומעמידים את תחתית הבסיס על אפס.
  geo.translate(-(bb.max.x + bb.min.x) / 2, -low, -(bb.max.z + bb.min.z) / 2);
  geo.computeBoundingBox();
  const hx = (bb.max.x - bb.min.x) / 2 + pad, hz = (bb.max.z - bb.min.z) / 2 + pad, top = -low + 0.001 * span;
  const barLen = NICE.filter((n) => n <= span * 0.3).pop() || 1;
  return {
    geo, count: parts.length, hasRoof: parts.some((p) => p.part === 'roof'),
    dims: [own.max.x - own.min.x, own.max.z - own.min.z, own.max.y - Math.max(own.min.y, 0)], // מטרים: רוחב, עומק, גובה
    figure: [hx - pad * 0.5, top, hz - pad * 0.45],
    bar: { len: barLen, pos: [-hx + pad * 0.4 + barLen / 2, top, hz - pad * 0.45], t: span * 0.008 },
  };
}

function paint(g, color) {
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) color.toArray(arr, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
}

// STL בינארי, במילימטרים, עם ציר Z כלפי מעלה. sizeMm: הצלע הארוכה של הבסיס.
export function toSTL(geo, sizeMm = 100, k0 = 0) {
  const pos = geo.attributes.position, idx = geo.index;
  const bb = geo.boundingBox;
  const k = k0 || sizeMm / Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z); // k0: קנה מידה קבוע, בלי התאמה לגודל
  const tri = idx ? idx.count / 3 : pos.count / 3;
  const buf = new ArrayBuffer(84 + tri * 50);
  const dv = new DataView(buf);
  dv.setUint32(80, tri, true);
  const P = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const nrm = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  let o = 84;
  for (let t = 0; t < tri; t++) {
    for (let j = 0; j < 3; j++) {
      const i = idx ? idx.getX(t * 3 + j) : t * 3 + j;
      P[j].set(pos.getX(i) * k, -pos.getZ(i) * k, pos.getY(i) * k);
    }
    nrm.crossVectors(e1.subVectors(P[1], P[0]), e2.subVectors(P[2], P[0])).normalize();
    for (const vec of [nrm, ...P]) {
      dv.setFloat32(o, vec.x, true); dv.setFloat32(o + 4, vec.y, true); dv.setFloat32(o + 8, vec.z, true);
      o += 12;
    }
    o += 2;
  }
  const size = [(bb.max.x - bb.min.x) * k, (bb.max.z - bb.min.z) * k, (bb.max.y - bb.min.y) * k].map((x) => Math.round(x));
  return { buffer: buf, triangles: tri, size, ratio: Math.round(1000 / k) }; // ratio: קנה המידה של ההדפסה, 1:ratio
}

// ערכת הדפסה במילימטרים: קובץ אחד שיש בו כל החלקים.
// הגוף עם לוח פיתוח השטח, דמות אדם של 1.75 מ' לקנה מידה, והגג מונח לצידו על אותו משטח.
// long: הצלע הארוכה במ"מ. 250 ממלא את המשטח; 180 חוסך כמחצית מהשטח, ולכן מהזמן ומהחומר.
export const BED = [230, 250, 250];
const inBed = (s) => Math.min(s.x, s.z) <= BED[0] + 0.01 && Math.max(s.x, s.z) <= BED[1] + 0.01 && s.y <= BED[2] + 0.01;
const bare = (g) => { if (g.index) g = g.toNonIndexed(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g; };
export function buildPlate(type, dna, ratio = 0, long = BED[1]) {
  const bed = [Math.min(BED[0], long * 0.92), long, Math.min(BED[2], long)];
  const parts = buildParts(type, dna).map((p) => (p.g ? p : { ...p, g: bare(new THREE.BoxGeometry(...p.s)).applyMatrix4(p.m) }));
  const hasRoof = parts.some((p) => p.part === 'roof');
  const pick = (roof) => mergeGeometries(parts.filter((p) => (p.part === 'roof') === roof).map((p) => bare(p.g.clone())));
  const body = pick(false);
  body.computeBoundingBox();
  const bb = body.boundingBox, strip = 1.3, low = Math.min(bb.min.y, 0);
  const w = bb.max.x - bb.min.x + strip, d = bb.max.z - bb.min.z, h = bb.max.y - low;
  // האדם עומד על רצועה צרה בשולי הלוח, כך שהוא לא נבלע בבניין
  const person = mergeGeometries([bare(new THREE.CylinderGeometry(0.13, 0.21, 1.45, 10)).translate(0, 0.725, 0), bare(new THREE.SphereGeometry(0.16, 10, 8)).translate(0, 1.6, 0)]);
  person.translate(bb.max.x + strip / 2, 0, bb.max.z - Math.min(1, d / 3));
  let roof = null, rs = null;
  if (hasRoof) {
    roof = pick(true);
    if (!parts.some((p) => p.up)) roof.rotateZ(Math.PI); // גג עם שקע מודפס הפוך; גג שנושא קירות מודפס כמו שהוא
    roof.computeBoundingBox();
    rs = roof.boundingBox.getSize(new THREE.Vector3());
  }
  // שני סידורים אפשריים לגג, לצד הגוף או מאחוריו. נבחר זה שנותן מודל גדול יותר.
  const mg = 2.4 + (roof ? 5 : 0);
  const need = (X, Z, Y) => Math.max((Math.min(X, Z) * 1000) / (bed[0] - mg), (Math.max(X, Z) * 1000) / (bed[1] - mg), (Y * 1000) / (bed[2] - 1.2));
  const side = roof ? need(w + rs.x, Math.max(d, rs.z), Math.max(h, rs.y)) : need(w, d, h);
  const back = roof ? need(Math.max(w, rs.x), d + rs.z, Math.max(h, rs.y)) : Infinity;
  if (!ratio) ratio = Math.ceil(Math.min(side, back));
  const k = 1000 / ratio, t = 1.2 / k, gap = 5 / k; // לוח בעובי 1.2 מ"מ: שש שכבות, מספיק לקשיחות
  const base = bare(new THREE.BoxGeometry(w + 2 * t, t - low, d + 2 * t));
  base.translate(bb.min.x + w / 2, (low - t) / 2, (bb.max.z + bb.min.z) / 2);
  const seat = (g) => { g.computeBoundingBox(); const b = g.boundingBox; g.translate(-b.min.x, -b.min.y, -b.min.z); g.computeBoundingBox(); return g; };
  let all = seat(mergeGeometries([body, person, base]));
  if (roof) {
    seat(roof);
    side <= back ? roof.translate(all.boundingBox.max.x + gap, 0, 0) : roof.translate(0, 0, all.boundingBox.max.z + gap);
    all = seat(mergeGeometries([all, roof]));
  }
  all.scale(k, k, k);
  all.computeBoundingBox();
  const s = all.boundingBox.getSize(new THREE.Vector3()), size = [s.x, s.z, s.y].map((n) => Math.round(n));
  const plates = [{ geo: all, name: hasRoof ? 'kit' : 'model', size, fits: inBed(s) }];
  return { plates, ratio, hasRoof, fits: plates[0].fits, wall: Math.round(0.2 * k * 10) / 10, area: Math.round((size[0] * size[1]) / 100), person: Math.round(1750 / ratio) };
}
