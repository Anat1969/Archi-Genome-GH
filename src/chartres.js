// קתדרלת שארטר, צרפת, 1194 עד 1220.
// נבנתה לפי התוכנית של ויולה-לה-דוק, מהמילון המנומק של האדריכלות הצרפתית, נחלת הכלל.
// הכיול: האורך הידוע, 130 מ'. מכאן יוצאים בתוכנית טרנספט של 63.4 מ' וספינה של 15.5 מ' בין העמודים, קרוב למידות הידועות.
// הגבהים ממקורות משניים: קמרון 37 מ', רכס הגג 51 מ', המגדל הדרומי 105 מ' והצפוני 113 מ'.
// מהתוכנית: שבעה מפרצי ספינה, טרנספט עם אגפים, מקהלה עם אגף כפול, אמבולטוריום ושלוש קפלות, ושני מגדלי המערב.
// x מצפון לדרום, z ממזרח למערב, והחזית המערבית קדימה. הגגות הגבוהים מתרוממים וחושפים את הספינה.
import { frame } from './kit.js';

export function chartres(b) {
  const { v, a, l, m } = b.d;
  const s = 0.8 + 0.5 * v, YB = 1, T = 1.2, wf = 0.2 + 0.5 * a, lh = 0.3 + 0.6 * l, d = 2 + 2.5 * m;
  const Y = (h) => YB + h * s;
  // קיר לאורך x המקומי, מחולק למפרצים, ובכל מפרץ חלון
  const seg = (F, x1, x2, y1, y2, nb, w, ys, yh, c = 'mat', th = T) => {
    const Lb = (x2 - x1) / nb;
    for (let i = 0; i < nb; i++) {
      const p = x1 + i * Lb, mid = p + Lb / 2, ww = Lb * w;
      if (w <= 0 || yh <= ys) { b.box(mid, (y1 + y2) / 2, 0, Lb, y2 - y1, th, c, F); continue; }
      b.box(p + (Lb - ww) / 4, (y1 + y2) / 2, 0, (Lb - ww) / 2, y2 - y1, th, c, F); b.box(p + Lb - (Lb - ww) / 4, (y1 + y2) / 2, 0, (Lb - ww) / 2, y2 - y1, th, c, F);
      b.box(mid, (y1 + ys) / 2, 0, ww, ys - y1, th, c, F); b.box(mid, (yh + y2) / 2, 0, ww, y2 - yh, th, c, F);
    }
  };
  const FX = (z) => frame(0, 0, z, 0), FZ = (x) => frame(x, 0, 0, Math.PI / 2); // קיר לאורך z: x מקומי הוא מינוס z
  const win = (y1, y2) => [y1 + 1.5 * s, y1 + 1.5 * s + (y2 - y1 - 3 * s) * lh];
  const arc = (cx, cz, r, p0, p1, n, y1, y2, w, skip = () => false) => {
    const P = (k) => { const q = ((p0 + ((p1 - p0) * k) / n) * Math.PI) / 180; return [cx + r * Math.cos(q), cz - r * Math.sin(q)]; };
    for (let k = 0; k < n; k++) {
      if (skip(p0 + ((p1 - p0) * (k + 0.5)) / n)) continue;
      const [x1, z1] = P(k), [x2, z2] = P(k + 1), [ys, yh] = win(y1, y2);
      seg(frame((x1 + x2) / 2, 0, (z1 + z2) / 2, Math.atan2(-(z2 - z1), x2 - x1)), -Math.hypot(x2 - x1, z2 - z1) / 2 - 0.3, Math.hypot(x2 - x1, z2 - z1) / 2 + 0.3, y1, y2, 1, w, ys, yh);
    }
  };
  const HA = Y(14), HV = Y(37), HR = Y(51), ZW = 49.4, ZT = 13.2, ZC = -15.6, ZA = -36.2;

  // --- פיתוח השטח: הקתדרלה על מסד, ומדרגות אל החזית המערבית ואל שני שערי הטרנספט ---
  b.bx(-45, 45, -0.4, 0, -72, 75, 'ground');
  b.bx(-22.2, 22.2, 0, YB, ZT, 65, 'ground'); b.bx(-31.7, 31.7, 0, YB, ZC, ZT, 'ground'); b.bx(-23.9, 23.9, 0, YB, ZA, ZC, 'ground'); b.cyl(0, 0, ZA, 23.9, YB, 'ground', { seg: 18 });
  b.stairs(0, 0, 69.2, Math.PI / 2, 6, YB / 6, 0.7, 30, 'ground');
  b.stairs(35.9, 0, -1.8, Math.PI, 6, YB / 6, 0.7, 20, 'ground'); b.stairs(-35.9, 0, -1.8, 0, 6, YB / 6, 0.7, 20, 'ground');
  for (const z of [30, 42, 54]) b.tree(-36, z, 9, 0);

  // --- הספינה: שבעה מפרצים. עמודים, קיר החלונות העליון שמעליהם, וקירות האגפים ---
  for (const sx of [-1, 1]) {
    const [c1, c2] = win(Y(20), HV), [a1, a2] = win(YB + 2, HA);
    seg(FZ(sx * 7.7), -ZW, -ZT, HA, HV, 7, wf, c1, c2); seg(FZ(sx * 17), -ZW, -ZT, YB, HA, 7, wf, a1, a2);
    for (let i = 0; i <= 7; i++) b.cyl(sx * 7.7, YB, ZT + (i * (ZW - ZT)) / 7, 1.1, HA - YB, 'mat', { seg: 10 });
    b.bx(Math.min(sx * 8.3, sx * 17.6), Math.max(sx * 8.3, sx * 17.6), HA, HA + 0.6, ZT, ZW, 'white'); // גג האגף
    // --- המקהלה: קיר עליון, שורת עמודים של האגף הכפול, וקיר חיצוני ---
    seg(FZ(sx * 7.7), -ZC, -ZA, HA, HV, 4, wf, c1, c2); seg(FZ(sx * 23.9), -ZC, -ZA, YB, HA, 4, wf, a1, a2);
    for (let i = 0; i <= 4; i++) for (const x of [7.7, 15.8]) b.cyl(sx * x, YB, ZA + (i * (ZC - ZA)) / 4, 1.1, HA - YB, 'mat', { seg: 10 });
    b.bx(Math.min(sx * 8.3, sx * 24.5), Math.max(sx * 8.3, sx * 24.5), HA, HA + 0.6, ZA, ZC, 'white');
    // --- הטרנספט: קיר הקצה עם חלון השושנה, קירות עליונים, אגפים ---
    const rs = 5 * (0.5 + 0.5 * l) * s;
    seg(FZ(sx * 31.7), -5.1, 8.7, YB, HV, 1, 0.75, Y(22) - rs, Y(22) + rs);
    for (const z of [-8.7, 5.1]) { seg(FX(z), sx > 0 ? 8.3 : -31.7, sx > 0 ? 31.7 : -8.3, HA, HV, 3, wf, c1, c2); for (const x of [16, 24]) b.cyl(sx * x, YB, z, 1.1, HA - YB, 'mat', { seg: 10 }); }
    seg(FX(ZT), sx > 0 ? 17 : -31.7, sx > 0 ? 31.7 : -17, YB, HA, 2, wf, a1, a2); seg(FX(ZC), sx > 0 ? 23.9 : -31.7, sx > 0 ? 31.7 : -23.9, YB, HA, 1, wf, a1, a2);
    for (const [z1, z2] of [[5.7, ZT], [ZC, -9.3]]) { b.bx(Math.min(sx * 8.3, sx * 31.7), Math.max(sx * 8.3, sx * 31.7), HA, HA + 0.6, z1, z2, 'white'); seg(FZ(sx * 31.7), -z2, -z1, YB, HA, 1, 0, 0, 0); }
    // --- התומכות: עמוד תמיכה חיצוני וקשת דואה אל הקיר העליון. מכוון החומריות קובע את עומק העמוד ---
    const fin = (o, pts, F) => b.profile(pts.map(([x, y]) => [sx * x, YB + y * s]), T, 'mat', F);
    for (let i = 0; i <= 7; i++) fin(0, [[17 + d, 0], [17 + d, 28], [8.3, 32], [8.3, 30], [17, 21.3], [17, 0]], FX(ZT + (i * (ZW - ZT)) / 7));
    for (let i = 0; i <= 4; i++) fin(0, [[23.9 + d, 0], [23.9 + d, 28], [8.3, 33], [8.3, 31], [15, 24.3], [15, 14.6], [16.6, 14.6], [16.6, 24], [23.9, 16.7], [23.9, 0]], FX(ZA + (i * (ZC - ZA)) / 4));
  }
  // --- האפסיס: קיר עליון על עמודים, אמבולטוריום, שלוש קפלות ותומכות רדיאליות ---
  arc(0, ZA, 7.7, 0, 180, 7, HA, HV, wf);
  for (let k = 1; k < 7; k++) { const q = (k * Math.PI) / 7; b.cyl(7.7 * Math.cos(q), YB, ZA - 7.7 * Math.sin(q), 1.1, HA - YB, 'mat', { seg: 10 }); }
  const chap = [[36.5, 23.5], [90, 24.7], [143.5, 23.5]];
  arc(0, ZA, 23.9, 0, 180, 9, YB, HA, wf, (q) => chap.some(([c]) => Math.abs(q - c) < 14));
  for (const [q, r] of chap) { const t = (q * Math.PI) / 180, cx = r * Math.cos(t), cz = ZA - r * Math.sin(t); arc(cx, cz, 5.8, q - 115, q + 115, 6, YB, HA, 0.4); b.cyl(cx, HA, cz, 6.2, 0.6, 'white', { seg: 12 }); }
  { const o = [], n = 14; for (let k = 0; k <= n; k++) { const q = (k * Math.PI) / n; o.push([24.5 * Math.cos(q), ZA - 24.5 * Math.sin(q)]); } for (let k = n; k >= 0; k--) { const q = (k * Math.PI) / n; o.push([8.3 * Math.cos(q), ZA - 8.3 * Math.sin(q)]); } b.prism(o, HA, 0.6, 'white'); }
  for (const q of [14, 63, 117, 166]) b.profile([[23.9 + d, 0], [23.9 + d, 28], [8.3, 33], [8.3, 31], [15, 24.3], [15, 14.6], [16.6, 14.6], [16.6, 24], [23.9, 16.7], [23.9, 0]].map(([x, y]) => [x, YB + y * s]), T, 'mat', frame(0, 0, ZA, (q * Math.PI) / 180));

  // --- החזית המערבית: שני מגדלים חלולים, שלושה שערים, חלון השושנה, ושני הצריחים ---
  for (const [sx, hs, ht] of [[-1, 62, 113], [1, 46, 105]]) {
    const x1 = sx > 0 ? 8.7 : -22.2, x2 = x1 + 13.5, top = Y(hs);
    b.bx(x1, x2, YB, top, ZW, ZW + 1.5, 'mat'); b.bx(x1, x2, YB, top, 63.5, 65, 'mat'); b.bx(x1, x1 + 1.5, YB, top, ZW + 1.5, 63.5, 'mat'); b.bx(x2 - 1.5, x2, YB, top, ZW + 1.5, 63.5, 'mat');
    b.lathe([[5.3, top], [6.7, top], [0.5, Y(ht)], [0.05, Y(ht)], [0.05, Y(ht) - 3]], (x1 + x2) / 2, ZW + 7.8, 'mat', 8);
  }
  seg(FX(63), -8.7, 8.7, YB, Y(16), 3, 0.5, YB, Y(9));
  { const rs = 6.5 * (0.5 + 0.5 * l) * s; seg(FX(63), -8.7, 8.7, Y(16), Y(44), 1, 0.75, Y(30) - rs, Y(30) + rs); }

  // --- הגגות הגבוהים: שתי לוחות משופעים שנפגשים ברכס, וחרוט מעל האפסיס. החלק הזה מתרומם ---
  const gable = [[-8.9, HV], [0, HR], [8.9, HV], [7.6, HV], [0, HR - 2 * s], [-7.6, HV]];
  b.cur = 'roof'; b.roofUp = true;
  b.profile(gable, 63.8 - ZA, 'white', FX((63.8 + ZA) / 2));
  b.profile(gable, 64.6, 'white', frame(0, 0, -1.8, Math.PI / 2));
  b.lathe([[7.6, HV], [8.9, HV], [0.5, HR], [0.05, HR], [0.05, HR - 2 * s]], 0, ZA, 'white', 14);
  b.cur = 'body'; b.roofUp = false;
}
