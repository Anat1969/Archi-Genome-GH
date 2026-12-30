// בניין עיריית בוסטון. קלמן, מקינל ונואלס, 1968.
// נבנה לפי חתך צפון-דרום עם סרגל קנה מידה ברגליים, לפי החזית המזרחית המקורית ולפי תוכניות הקומות.
// הכיול: סרגל החתך, 100 רגל. מכאן אורך של 99 מ', רוחב של 76 מ' וגובה של 41 מ' מעל הרחוב הנמוך.
// מהחתך: הרחבה גבוהה מהרחוב ב-5.5 מ', בסיס הלבנים, קומת הביניים הבולטת בדרום,
// הכתר של שלוש הקומות העליונות שמתרחב כלפי מעלה, והחצר הפנימית שמתרחבת כלפי מעלה ומוסטת צפונה.
// x מדרום לצפון, z ממערב (הרחבה) למזרח (הרחוב). הכול חלול. הכתר מתרומם, ומגדלי השירות משמשים לו פינים.
export function boston(b) {
  const { v, a, l, m } = b.d;
  const s = 0.6 + 0.445 * v, PZ = 5.5, HB = 12.5 * s, HM = 15.5 * s, H5 = 22 * s, HC = 26.5 * s, HT = 41 * s, t = 1, r = 0.6;
  const walls = (x1, x2, z1, z2, y1, y2, th, c) => { b.bx(x1, x2, y1, y2, z1, z1 + th, c); b.bx(x1, x2, y1, y2, z2 - th, z2, c); b.bx(x1, x1 + th, y1, y2, z1 + th, z2 - th, c); b.bx(x2 - th, x2, y1, y2, z1 + th, z2 - th, c); };
  const rect = (x1, x2, z1, z2) => [[x1, z1], [x2, z1], [x2, z2], [x1, z2]];

  // --- פיתוח השטח: רחוב נמוך בצפון ובמזרח, רחבה מוגבהת במערב ובדרום, ושני גרמי מדרגות ביניהם ---
  b.bx(-56, 54, -0.2, 0, -48, 44, 'ground');
  const pod = (x1, x2, z1, z2, c) => { b.bx(x1, x2, PZ - 0.3, PZ, z1, z2, c); walls(x1, x2, z1, z2, 0, PZ - 0.3, r, 'ground'); if (z2 - z1 > 12) for (let x = x1 + 9; x < x2 - 4; x += 9) b.bx(x, x + r, 0, PZ - 0.3, z1, z2, 'ground'); };
  pod(-56, 49.5, -48, -38, 'ground'); pod(-56, -49.5, -38, 38, 'ground'); pod(-49.5, -12, -38, 38, 'floor');
  b.stairs(-52.75, 0, 44, Math.PI / 2, 16, PZ / 16, 6 / 16, 6, 'ground');
  b.stairs(54, 0, -43, Math.PI, 16, PZ / 16, 4.5 / 16, 8, 'ground');
  for (const z of [-12, 8, 28]) b.tree(52, z, 9, 0);

  // --- בסיס הלבנים בחצי הצפוני: קופסה חלולה על צלעות, והגג שלה הוא מפלס הציבור ---
  walls(-12, 49.5, -38, 38, 0, HB - 0.3, t, 'wood'); b.bx(-12, 49.5, HB - 0.3, HB, -38, 38, 'floor');
  for (const x of [-2, 8.5, 19, 29.5, 40]) b.bx(x, x + r, 0, HB - 0.3, -37.3, 37.3, 'wood');
  // גרם המדרגות המונומנטלי, מהמבואה שבמפלס הרחבה אל מפלס הציבור
  b.stairs(-20, PZ, 0, 0, 20, (HB - PZ) / 20, 0.4, 14, 'floor');

  // --- העמודים ההיקפיים: סנפירי בטון בניצב לחזית, מהבסיס עד תחתית הכתר ---
  const y0 = (x) => (x < -12 ? PZ : HB), cxs = Array.from({ length: 12 }, (_, i) => -46.5 + (i * 93) / 11), czs = Array.from({ length: 7 }, (_, j) => -26.25 + j * 8.75);
  for (const x of cxs) for (const z of [-35, 35]) b.bx(x - 0.8, x + 0.8, y0(x), HC, z - 1.5, z + 1.5, 'mat');
  for (const z of czs) { b.bx(-47.8, -45.2, PZ, HC, z - 0.8, z + 0.8, 'mat'); b.bx(45.2, 47.8, HB, HC, z - 0.8, z + 0.8, 'mat'); }

  // --- מגדלי השירות: ארבעה צינורות חלולים שעולים דרך הכתר ומסתיימים בחדרי המכונות שעל הגג ---
  const cores = [[-33, -22, 44], [-33, 22, 44], [33, -22, 47], [33, 22, 47]];
  for (const [x, z, h] of cores) { walls(x - 4, x + 4, z - 4, z + 4, y0(x), h * s - 0.3, t, 'mat'); b.bx(x - 4, x + 4, h * s - 0.3, h * s, z - 4, z + 4, 'mat'); }

  // --- קומת הביניים: קופסאות בולטות על קירות נושאים. מכוון הפתח קובע את גודל החלון ---
  const ap = 0.25 + 0.6 * a;
  const hang = (x1, x2, z1, z2, face, piers) => {
    const base = y0((x1 + x2) / 2);
    b.bx(x1, x2, HM, HM + 0.3, z1, z2, 'floor');
    for (const p of piers) face === 'z' ? b.bx(p - 0.5, p + 0.5, base, HM, z1, z2, 'mat') : b.bx(x1, x2, base, HM, p - 0.5, p + 0.5, 'mat');
    const hh = H5 - HM - 0.3, g = (hh * ap) / 2, c = HM + 0.3 + hh / 2;
    if (face === 'z') { b.bx(x1, x1 + t, HM, H5, z1, z2, 'mat'); b.bx(x2 - t, x2, HM, H5, z1, z2, 'mat'); b.bx(x1, x2, HM, c - g, z2 - t, z2, 'mat'); b.bx(x1, x2, c + g, H5, z2 - t, z2, 'mat'); b.bx(x1 + t, x2 - t, c - g, c + g, z2 - 0.5, z2 - 0.3, 'glass'); }
    else { b.bx(x1, x2, HM, H5, z1, z1 + t, 'mat'); b.bx(x1, x2, HM, H5, z2 - t, z2, 'mat'); b.bx(x1, x1 + t, HM, c - g, z1, z2, 'mat'); b.bx(x1, x1 + t, c + g, H5, z1, z2, 'mat'); b.bx(x1 + 0.3, x1 + 0.5, c - g, c + g, z1 + t, z2 - t, 'glass'); }
  };
  hang(-52.9, -42, -13.1, 21.9, 'x', [-13.1 + 0.5, -4.4, 4.4, 13.1, 21.9 - 0.5]); // לשכת ראש העיר, בולטת 3.4 מ' דרומה
  hang(-38, -13, 31, 38, 'z', cxs.filter((x) => x > -39 && x < -12)); // חזית מזרח, הגוש הדרומי
  hang(-5, 13, 31, 38, 'z', cxs.filter((x) => x > -5 && x < 13)); // חזית מזרח, אולם המועצה

  // --- הכתר: שלוש קומות שכל אחת בולטת מעל זו שמתחתיה, והחצר הפנימית שמתרחבת כלפי מעלה ---
  const cs = 0.8 + 0.36 * l, oi = [2.2, 0.75, 0], cx = [10.5, 13.5, 16.5].map((q) => q * cs), cz = [8.5, 11, 14].map((q) => q * cs), th = (HT - HC) / 3, nf = Math.round(6 + 30 * m);
  b.cur = 'roof'; b.roofUp = true;
  for (let k = 0; k < 3; k++) {
    const X = 49.5 - oi[k], Z = 38 - oi[k], h1 = HC + k * th, h2 = k === 2 ? HT - 0.3 : h1 + th;
    walls(-X, X, -Z, Z, h1, h2, t, 'mat');
    if (k) { const P = 49.5 - oi[k - 1], Q = 38 - oi[k - 1]; b.prism(rect(-X, X, -Z, Z), h1, 0.3, 'mat', [rect(-P + t, P - t, -Q + t, Q - t)]); } // מדף הבליטה
    walls(9 - cx[k], 9 + cx[k], -cz[k], cz[k], HC, h2, t, 'mat'); // קיר החצר, יורד עד תחתית הכתר כדי שיודפס בלי תמיכות
    if (k) b.prism(rect(9 - cx[k], 9 + cx[k], -cz[k], cz[k]), h1 - 0.3, 0.3, 'floor', [rect(9 - cx[k - 1], 9 + cx[k - 1], -cz[k - 1], cz[k - 1])]); // מרפסת החצר
    for (const x of [-38.5, -27.5, -16.5, -5.5, 5.5, 16.5, 27.5, 38.5]) { // צלעות פנימיות שנושאות את הגג
      if (x > 9 - cx[k] && x < 9 + cx[k]) { b.bx(x, x + r, h1, h2, -Z, -cz[k], 'mat'); b.bx(x, x + r, h1, h2, cz[k], Z, 'mat'); } else b.bx(x, x + r, h1, h2, -Z, Z, 'mat');
    }
    // סנפירי הבטון הטרומיים שבחזיתות: מכוון החומריות קובע את הצפיפות
    const nz = Math.round((nf * 76) / 99);
    for (let i = 0; i < nf; i++) { const x = -X + ((i + 0.5) * 2 * X) / nf; for (const sg of [-1, 1]) b.box(x, (h1 + h2) / 2 + 0.3, sg * (Z + 0.25), 0.5, h2 - h1 - 1.4, 0.5, 'mat'); }
    for (let j = 0; j < nz; j++) { const z = -Z + ((j + 0.5) * 2 * Z) / nz; for (const sg of [-1, 1]) b.box(sg * (X + 0.25), (h1 + h2) / 2 + 0.3, z, 0.5, h2 - h1 - 1.4, 0.5, 'mat'); }
  }
  b.prism(rect(-49.5, 49.5, -38, 38), HT - 0.3, 0.3, 'white', [rect(9 - cx[2], 9 + cx[2], -cz[2], cz[2]), ...cores.map(([x, z]) => rect(x - 4.5, x + 4.5, z - 4.5, z + 4.5))]);
  b.cur = 'body'; b.roofUp = false;
}
