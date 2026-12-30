// בית פרנסוורת', פלאנו, אילינוי. מיס ון דר רוהה, 1951. נבנה לפי שרטוטי המדידה של סקר הבניינים
// ההיסטוריים של ארצות הברית, סקר IL-1105 משנת 2009, ספריית הקונגרס, נחלת הכלל.
// גיליון 3 (תוכנית עם כל המידות) וגיליון 4 (חזיתות עם המפלסים).
// הקואורדינטות ברגל: x מזרחה מקצה לוח הבית, z דרומה מקצהו הצפוני, h מעל המרפסת התחתונה.
// מהשרטוט: לוח הבית 77.34 × 28.67, המרפסת התחתונה 55.25 × 22.65, רצפה ‎+2.33, תקרה ‎+11.75, ראש הכרכוב ‎+13.5, הקרקע ‎-2.17.
const FT = 0.3048, X0 = 28, Z0 = 26, GR = -2.17;
const P = (x) => (x - X0) * FT, Q = (z) => (z - Z0) * FT, H = (h) => (h - GR + 0.4) * FT;

export function farnsworth(b) {
  const { v, a, l, m } = b.d;
  const slide = 40 * (v - 0.15); // כמה שני המישורים מוסטים זה מזה. 0 הוא המדוד.
  const ceil = 11.75 + 5 * (l - 0.7), top = ceil + 1.75;
  const ts = 1.25 * (1 + 0.8 * (m - 0.4)); // עובי הלוחות
  const box = (x1, x2, z1, z2, h1, h2, c) => b.bx(P(x1), P(x2), H(h1), H(h2), Q(z1), Q(z2), c);
  const L = 77.34, D = 28.67, F = 2.33, cw = 0.9; // עמודי הפלדה עובו מעט, כדי שיודפסו
  const cols = [5.66, 27.66, 49.69, 71.71];

  // --- פיתוח השטח: אחו שטוח ליד הנהר. הבית מורם ממנו בגלל ההצפות. ---
  box(-34, 90, -12, 68, GR - 0.4, GR, 'green');
  box(-34, 90, 64, 68, GR - 0.4, GR + 0.15, 'water'); // שפת נהר הפוקס, מדרום
  b.tree(P(36), Q(58), 9, H(GR)); b.tree(P(-24), Q(2), 8, H(GR)); b.tree(P(84), Q(40), 7, H(GR));

  // --- המרפסת התחתונה: מישור שני, נמוך ומוסט ---
  const tx = -22 - slide, tz1 = 29.4, tz2 = 52.05;
  box(tx, tx + 55.25, tz1, tz2, -ts, 0, 'white');
  for (const x of [tx + 5.63, tx + 27.63, tx + 49.63]) box(x - cw / 2, x + cw / 2, tz2, tz2 + cw, GR, 0, 'metal');
  box(tx + 5.63 - cw / 2, tx + 5.63 + cw / 2, tz1 - cw, tz1, GR, 0, 'metal');
  // --- שני גרמי המדרגות: מהאחו אל המרפסת, ומהמרפסת אל הבית ---
  const sx1 = 10.64, sx2 = 22.66;
  for (let i = 0; i < 4; i++) box(sx1, sx2, tz2 + (4.72 * (3 - i)) / 4, tz2 + (4.72 * (4 - i)) / 4, GR, GR + ((i + 1) * -GR) / 5, 'white');
  for (let i = 0; i < 5; i++) box(sx1, sx2, D + (7.17 * (4 - i)) / 5, D + (7.17 * (5 - i)) / 5, 0, ((i + 1) * F) / 6, 'white');

  // --- הבית: לוח רצפה אחד, נישא על שמונה עמודים שעומדים מחוץ לו ---
  box(0, L, 0, D, F - ts, F, 'white');
  for (const x of cols) for (const z of [-cw, D]) box(x - cw / 2, x + cw / 2, z, z + cw, GR, top, 'metal');
  b.cyl(P(52.5), H(GR), Q(10.3), 1.4 * FT, (F - ts - GR) * FT, 'metal', { seg: 16 }); // פיר התשתיות, החיבור היחיד לקרקע
  // הזכוכית: מרצפה עד תקרה, בכל ההיקף. פתח קטן יותר מוסיף חלוקות.
  const k = Math.max(1, Math.round(1 + 3 * (0.95 - a))), t = 0.55, g0 = 22;
  const mull = (pts, ax, fixed) => { const all = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < k; j++) all.push(pts[i] + ((pts[i + 1] - pts[i]) * j) / k); all.push(pts[pts.length - 1]);
    for (const u of all) { const q = Math.min(Math.max(u, pts[0] + t / 2), pts[pts.length - 1] - t / 2); if (ax === 'x') box(q - t / 2, q + t / 2, fixed - t / 2, fixed + t / 2, F, ceil, 'metal'); else box(fixed - t / 2, fixed + t / 2, q - t / 2, q + t / 2, F, ceil, 'metal'); } };
  const xs = [g0, 27.66, 38.68, 49.69, 60.7, 71.71, L];
  mull(xs, 'x', t / 2); mull(xs, 'x', D - t / 2); mull([0, 14.33, D], 'z', L - t / 2); mull([0, 11.3, 17.4, D], 'z', g0 + t / 2);
  for (const z of [t / 2, D - t / 2]) box(g0, L, z - t / 2, z + t / 2, F, F + 0.35, 'metal');
  for (const x of [g0 + t / 2, L - t / 2]) box(x - t / 2, x + t / 2, 0, D, F, F + 0.35, 'metal');
  // הליבה: גוש עץ אחד שמחלק את החלל בלי קירות. מטבח מצפון, אח מדרום, שני חדרי רחצה בקצוות.
  const c1 = 40, c2 = 64.8, cz1 = 4.2, cz2 = 16.4, ch = F + 8, w = 0.5;
  box(c1, c2, cz1 + 2.3, cz1 + 2.3 + w, F, ch, 'wood'); box(c1, c2, cz2 - w, cz2, F, ch, 'wood');
  for (const x of [c1, 48.3, 56.7, c2 - w]) box(x, x + w, cz1 + 2.3, cz2, F, ch, 'wood');
  box(48.3, 57.2, cz1 + 2.3, cz2, ch, ceil, 'wood'); // החלק המרכזי עולה עד התקרה
  box(44.3, 61, cz1, cz1 + 2.3, F, F + 3, 'wood'); // משטח המטבח
  box(49.6, 55.4, cz2, cz2 + 0.9, F, F + 1.3, 'rock'); // מדף האח
  box(67.9, 70.2, 14.3, 26.3, F, F + 6, 'wood'); // ארון הבגדים, שמסתיר את אזור השינה
  // ריהוט: שולחן האוכל, המיטה, ושתי כורסאות מול האח
  box(27.5, 34.5, 4.5, 7.8, F + 2.3, F + 2.5, 'wood'); for (const x of [28.2, 33.4]) box(x, x + 0.4, 5.9, 6.3, F, F + 2.3, 'wood');
  box(71, 76, 3.5, 10.3, F, F + 1.6, 'wood');
  for (const x of [47.5, 55]) box(x, x + 2.6, 21, 23.6, F, F + 1.4, 'wood');

  // --- החלק שמתרומם: לוח הגג. שמונת העמודים שמחוצה לו מחזיקים אותו במקום. ---
  b.cur = 'roof'; b.roofUp = true;
  box(0, L, 0, D, ceil, top, 'white');
  box(47, 58, 6, 14, top, top + 0.7, 'white'); // הגבהת הציוד שעל הגג
  b.cur = 'body'; b.roofUp = false;
}
