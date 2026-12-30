// בניין האספה הלאומית, דאקה, בנגלדש. לואי קאהן, 1962 עד 1982.
// נבנה לפי תוכנית הקומה הסופית של קאהן ולפי החתך לאורך, מהגן אל אולם התפילה.
// הכיול: גובה הגושים ההיקפיים 110 רגל, 33.5 מ', והגוש המרכזי 155 רגל, 47.2 מ' (מקור משני).
// היחס ביניהם בחתך, 1.43, תואם ליחס הידוע, 1.41. מכאן קנה המידה של התוכנית, ואורך של כ-187 מ'.
// מהתוכנית: האולם המתומן, טבעת המסדרון, ארבעה גושי משרדים באלכסונים, אולם הכניסה מהגן בצפון,
// חצר הרחצה ואולם התפילה עם ארבעת הגלילים בדרום, הטרקלין הסגלגל במערב והמזנון במזרח.
// x ממערב למזרח, z מצפון לדרום, והמרכז באולם. הכול קליפות חלולות. הגגות והתוף העליון מתרוממים כחלק אחד.
import { frame } from './kit.js';

export function dhaka(b) {
  const { v, a, l, m } = b.d;
  const s = 0.525 + 0.5 * v, H = 33.5 * s, HC = 47.2 * s, t = 1.2, n = Math.max(1, Math.round(m * 7)), R = 37.4, RA = 42.2;
  const F = (cx, cz, th) => frame(cx, 0, cz, -th);
  const rb = (P, u1, u2, w1, w2, h1, h2, c = 'mat') => b.box((u1 + u2) / 2, (h1 + h2) / 2, (w1 + w2) / 2, u2 - u1, h2 - h1, w2 - w1, c, P);
  // קיר בטון עם פסי השיש: הנדבכים מתחלפים בנסיגה קלה
  const wl = (P, u1, u2, w1, w2, h1, h2) => { for (let k = 0; k < n; k++) { const q = k % 2 ? 0.06 : 0, hh = (h2 - h1) / n; rb(P, u1 + q, u2 - q, w1 + q, w2 - q, h1 + k * hh, h1 + (k + 1) * hh); } };
  // פתח ענק בקיר: חריץ גבוה, עם סף ומשקוף
  const slot = Math.min(0.8, 0.2 + 0.6 * a);
  const cut = (P, along, p1, p2, q1, q2) => {
    const g = ((q2 - q1) * slot) / 2, c = (q1 + q2) / 2, put = (x1, x2, h1, h2) => (along === 'w' ? wl(P, p1, p2, x1, x2, h1, h2) : wl(P, x1, x2, p1, p2, h1, h2));
    put(q1, c - g, 0, H); put(c + g, q2, 0, H); put(c - g, c + g, 0, H * 0.15); put(c - g, c + g, H * 0.85, H);
  };
  const tube = (P, su, sw, open = {}) => {
    const hu = su / 2, hw = sw / 2;
    for (const [k, along, p1, p2, q1, q2] of [['u+', 'w', hu - t, hu, -hw, hw], ['u-', 'w', -hu, -hu + t, -hw, hw], ['w+', 'u', hw - t, hw, -hu + t, hu - t], ['w-', 'u', -hw, -hw + t, -hu + t, hu - t]]) {
      if (open[k] === 'none') continue;
      if (open[k]) cut(P, along, p1, p2, q1, q2); else if (along === 'w') wl(P, p1, p2, q1, q2, 0, H); else wl(P, q1, q2, p1, p2, 0, H);
    }
    rb(P, -hu, hu, -hw, hw, 0, 0.3, 'floor');
  };
  const ring = (cx, cz, r, h1, h2, seg = 24, c = 'mat') => b.lathe([[r - t, h1], [r, h1], [r, h2], [r - t, h2]], cx, cz, c, seg);
  const lids = [];

  // --- פיתוח השטח: האגם המלאכותי שהבניין עומד בו, הרחבה שבדרום והגן שבצפון ---
  b.bx(-84, 82, -0.1, 0, -85, 104, 'water');
  b.bx(-60, 60, 0, 0.3, 96, 104, 'ground'); b.bx(-60, -22, 0, 0.3, 80, 96, 'ground'); b.bx(22, 60, 0, 0.3, 80, 96, 'ground');
  for (const [x, z] of [[-50, 88], [-34, 90], [36, 89], [52, 87]]) b.tree(x, z, 12, 0.3);
  for (let k = 0; k < 4; k++) b.bx(-20, 20, 0, 0.3 + (3 - k) * 0.3, 96 + k * 1, 97 + k * 1, 'floor'); // המדרגות מהרחבה אל אולם התפילה

  // --- המרכז: האולם המתומן עם שורות המושבים, והטבעת שסביבו ---
  b.cyl(0, 0, 0, RA, 0.3, 'floor', { seg: 16 });
  ring(0, 0, R, 0, H, 16); ring(0, 0, 22, 0, H * 0.92, 8);
  for (let k = 0; k < 5; k++) b.lathe([[6 + 3 * k, 0.3], [9 + 3 * k, 0.3], [9 + 3 * k, 1.1 + 0.8 * k], [6 + 3 * k, 1.1 + 0.8 * k]], 0, 0, 'floor', 8);

  // --- ארבעה גושי המשרדים שבאלכסונים: ריבועים של 32 מ', ובכל חזית חיצונית פתח ענק ---
  for (let k = 0; k < 4; k++) { const th = Math.PI / 4 + (k * Math.PI) / 2, P = F(58.2 * Math.cos(th), 58.2 * Math.sin(th), th); tube(P, 32, 32, { 'u+': true, 'w+': true, 'w-': true }); lids.push([P, 32, 32]); }

  // --- צפון: אולם הכניסה מהגן, ובחזיתו ארבעה פתחים עגולים ---
  const PN = F(0, -67.7, 0); tube(PN, 34.6, 29.8, { 'w-': 'none', 'u+': true, 'u-': true }); lids.push([PN, 34.6, 29.8]);
  const cell = 14, r = Math.min(6.6, 3.2 + 6 * a), zN = -82.6 + t / 2, FN = frame(0, 0, zN, 0), arc = (sx, sy) => { const p = [[sx * cell / 2, sy * cell / 2], [sx * cell / 2, 0], [sx * r, 0]]; for (let i = 1; i <= 6; i++) { const q = (i / 6) * Math.PI / 2; p.push([sx * r * Math.cos(q), sy * r * Math.sin(q)]); } p.push([0, sy * cell / 2]); return p; };
  for (const cu of [-7, 7]) for (const cv of [9, 23]) for (const sx of [-1, 1]) for (const sy of [-1, 1]) b.profile(arc(sx, sy).map(([u, w]) => [cu + u, (cv + w) * s]), t, 'mat', FN);
  b.bx(-17.3, -14, 0, H, zN - t / 2, zN + t / 2, 'mat'); b.bx(14, 17.3, 0, H, zN - t / 2, zN + t / 2, 'mat'); b.bx(-14, 14, 0, 2 * s, zN - t / 2, zN + t / 2, 'mat'); b.bx(-14, 14, 30 * s, H, zN - t / 2, zN + t / 2, 'mat');
  wl(F(0, -47.5, 0), -7, -7 + t, -5.3, 5.3, 0, H); wl(F(0, -47.5, 0), 7 - t, 7, -5.3, 5.3, 0, H); lids.push([F(0, -47.5, 0), 14, 10.6]);

  // --- דרום: חצר הרחצה העגולה, ואולם התפילה עם ארבעת הגלילים, מוסט מעט לכיוון מכה ---
  ring(0, 56.6, 14.4, 0, H); b.cyl(0, 0, 56.6, 14.4, 0.3, 'floor', { seg: 24 });
  const tm = (5 * Math.PI) / 180, PM = F(0, 85, tm); tube(PM, 27, 25, { 'w+': true }); lids.push([PM, 27, 25]);
  const cyls = [[-12.5, -12.5], [12.5, -12.5], [-12.5, 12.5], [12.5, 12.5]].map(([u, w]) => [u * Math.cos(tm) - w * Math.sin(tm), 85 + u * Math.sin(tm) + w * Math.cos(tm)]);
  for (const [x, z] of cyls) { ring(x, z, 8.6, 0, H); b.cyl(x, 0, z, 8.6, 0.3, 'floor', { seg: 24 }); }

  // --- מערב: הטרקלין הסגלגל. מזרח: המזנון, עם שני חצאי הגלילים שפונים אל המרכז ---
  ring(-68.6, -8.5, 13, 0, H); ring(-68.6, 9.5, 13, 0, H); b.cyl(-68.6, 0, -8.5, 13, 0.3, 'floor', { seg: 24 }); b.cyl(-68.6, 0, 9.5, 13, 0.3, 'floor', { seg: 24 });
  wl(F(-48.5, 0, 0), -7, 7, -6, -6 + t, 0, H); wl(F(-48.5, 0, 0), -7, 7, 6 - t, 6, 0, H); lids.push([F(-48.5, 0, 0), 14, 12]);
  const PE = F(69.4, 0.5, 0); tube(PE, 18.7, 42, { 'u+': true }); lids.push([PE, 18.7, 42]);
  ring(60, -10, 10.5, 0, H); ring(60, 11, 10.5, 0, H); b.cyl(60, 0, -10, 10.5, 0.3, 'floor', { seg: 24 }); b.cyl(60, 0, 11, 10.5, 0.3, 'floor', { seg: 24 });
  wl(F(46, 0.5, 0), -5, 5, -6, -6 + t, 0, H); wl(F(46, 0.5, 0), -5, 5, 6 - t, 6, 0, H); lids.push([F(46, 0.5, 0), 10, 12]);

  // --- הגגות והתוף העליון: חלק אחד שמתרומם. מכוון האור מגביה את גג המטרייה שמעל האולם ---
  const rise = 2 + 6 * l;
  b.cur = 'roof'; b.roofUp = true;
  const HD = HC - rise;
  b.lathe([[R - t, H], [RA + 0.6, H], [RA + 0.6, H + 0.6], [R, H + 0.6], [R, HD], [R - t, HD]], 0, 0, 'mat', 16);
  b.lathe([[R - t, HD - 0.6], [3, HC - 0.6], [3, HC], [R - t, HD]], 0, 0, 'white', 16);
  for (const [P, su, sw] of lids) rb(P, -su / 2, su / 2, -sw / 2, sw / 2, H, H + 0.6, 'white');
  for (const [x, z, rr] of [[0, 56.6, 14.4], [-68.6, -8.5, 13], [-68.6, 9.5, 13], [60, -10, 10.5], [60, 11, 10.5], ...cyls.map(([x, z]) => [x, z, 8.6])]) b.cyl(x, H, z, rr, 0.6, 'white', { seg: 24 });
  b.cur = 'body'; b.roofUp = false;
}
