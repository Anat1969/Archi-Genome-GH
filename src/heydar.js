// מרכז היידר אלייב, באקו. זאהה חדיד אדריכלים, 2012.
// נבנה לפי שלושה שרטוטים של המשרד, כולם עם סרגל קנה מידה: חתך A-A, תוכנית האתר והחתך לאורך.
// מהחתך: אורך של 156 מ', שיא בגובה 74.5 מ' בקצה הצפוני, גג שיורד ל-30 מ' ומתקפל אל הרחבה בדרום.
// מהחתך לאורך: קו הרקיע ממערב למזרח, 43 מ' באונה המערבית, שקע של 27 מ', ועלייה אל השיא במזרח.
// המעטפת היא משטח אחד רציף, והיא החלק שמתרומם: מתחתיה הספרייה, אולם הכנסים והאודיטוריום.
// px ממערב למזרח, py מצפון לדרום, במטרים. הרחבה בחזית, והשיא מאחור.
export function heydar(b) {
  const { v, a, l, m } = b.d;
  const s = 0.675 + 0.5 * v, hc = 6 + 20 * a, N = Math.round(28 - 16 * m), W = 1.6, YB = 6;
  const ss = (p, q, x) => { const t = Math.min(1, Math.max(0, (x - p) / (q - p))); return t * t * (3 - 2 * t); };
  const lerp = (p, q, t) => p + (q - p) * t;
  const tab = (T) => (x) => { for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; };
  const B = tab([[0, 0.85], [8.5, 1], [17, 0.75], [23.5, 0.45], [30, 0.24], [37, 0.115], [43, 0.046], [56, 0], [200, 0]]); // גבנון השיא, מהחתך
  const FE = tab([[0, 31], [69, 30.5], [95, 30], [122, 28.5], [135, 26.5], [148, 22], [154, 17], [157, 10], [160, 0.6]]); // הגג הארוך, מהחתך
  const L = tab([[0, 43], [33, 43], [55, 33], [73, 27], [87, 33], [114, 46], [141, 65], [160, 74.5], [168, 74.5]]); // קו הרקיע, מהחתך לאורך
  const x0 = (py) => (py <= 78 ? 0 : 60);
  const H = (px, py) => {
    const fw = py <= 78 ? lerp(31, hc, ss(40, 78, py)) : hc * (1 - ss(78, 110, py)), flat = lerp(fw, FE(py), ss(60, 100, px));
    const e = Math.min(px - x0(py), 168 - px), round = e < 8 ? 0.55 + 0.45 * Math.sqrt(1 - ((8 - e) / 8) ** 2) : 1;
    return Math.max(0.6, s * (flat + (L(px) - 31) * B(py)) * round);
  };
  const X = (px) => px - 84, Z = (py) => py - 80;
  const walls = (x1, x2, z1, z2, y1, y2, th, c) => { b.bx(x1, x2, y1, y2, z1, z1 + th, c); b.bx(x1, x2, y1, y2, z2 - th, z2, c); b.bx(x1, x1 + th, y1, y2, z1 + th, z2 - th, c); b.bx(x2 - th, x2, y1, y2, z1 + th, z2 - th, c); };

  // --- פיתוח השטח: הבניין על רחבה מוגבהת, ממערב טרסה נמוכה עם בריכת השתקפות, ושני גרמי מדרגות ---
  b.bx(-150, 100, -0.4, 0, -90, 100, 'ground');
  b.bx(-100, 100, YB - 0.8, YB, -90, 100, 'ground'); walls(-100, 100, -90, 100, 0, YB - 0.8, 1.2, 'ground');
  for (let x = -85; x < 95; x += 15) b.bx(x, x + 1.2, 0, YB - 0.8, -90, 100, 'ground');
  b.bx(-130, -100, 2.2, 3, -90, 100, 'ground'); walls(-130, -100, -90, 100, 0, 2.2, 1.2, 'ground'); b.bx(-116, -114.8, 0, 2.2, -90, 100, 'ground');
  b.stairs(-103.6, 3, 10, 0, 8, 0.375, 0.45, 14, 'ground'); b.stairs(-133.6, 0, -30, 0, 8, 0.375, 0.45, 14, 'ground');
  b.bx(-128, -106, 3, 3.2, 40, 85, 'water');
  for (const z of [-70, -45, 20, 60]) b.tree(-142, z, 9, 0);

  // --- הפנים, שנחשף כשהמעטפת מתרוממת ---
  // הספרייה שמתחת לשיא: קומות על קירות נושאים, ארבע רחבות ומעליהן שלוש צרות
  for (const px of [104, 132]) b.bx(X(px), X(px) + 1, YB, YB + 26 * s, Z(5), Z(27), 'white');
  b.bx(X(159), X(160), YB, YB + 26 * s, Z(16), Z(27), 'white');
  for (const px of [135, 147.5, 159]) b.bx(X(px), X(px) + 1, YB, YB + 45.5 * s, Z(5), Z(16), 'white');
  for (let k = 1; k <= 4; k++) b.bx(X(104), X(160), YB + 6.5 * k * s - 0.8, YB + 6.5 * k * s, Z(5), Z(27), 'floor');
  for (let k = 5; k <= 7; k++) b.bx(X(135), X(160), YB + 6.5 * k * s - 0.8, YB + 6.5 * k * s, Z(5), Z(16), 'floor');
  // אולם הכנסים
  walls(X(105), X(160), Z(32), Z(62), YB, YB + 12 * s, 1, 'white'); b.bx(X(132), X(133), YB, YB + 12 * s, Z(32), Z(62), 'white');
  // האודיטוריום: בית הבמה, הבמה, ושורות המושבים שעולות דרומה
  b.bx(X(112), X(152), YB, YB + 23 * s, Z(69), Z(70), 'white'); b.bx(X(112), X(113), YB, YB + 23 * s, Z(70), Z(83), 'white'); b.bx(X(151), X(152), YB, YB + 23 * s, Z(70), Z(83), 'white');
  b.bx(X(113), X(151), YB, YB + 1.2, Z(70), Z(83), 'floor');
  b.stairs(X(132), YB, Z(84), -Math.PI / 2, 12, 1.5 * s, 2.8, 36, 'wood');
  // חזית הזכוכית של הכניסה הראשית, מתחת לשפת המעטפת
  b.bx(X(6), X(54), YB, YB + Math.max(2, (hc - 2.5) * s), Z(80.3), Z(80.8), 'glass');

  // --- המעטפת: חתכי רוחב שנמתחים זה אל זה מצפון לדרום. מכוון החומריות קובע את עדינות הלוחות ---
  const st = [0, 1.6]; for (let p = 4; p <= 76; p += 4) st.push(p); st.push(78, 80); for (let p = 84; p <= 160; p += 4) st.push(p);
  const rings = st.map((py, si) => {
    const a0 = x0(py), xs = Array.from({ length: N }, (_, i) => a0 + ((168 - a0) * i) / (N - 1)), r = [[X(a0), YB, Z(py)]];
    for (const px of xs) r.push([X(px), YB + H(px, py), Z(py)]);
    r.push([X(168), YB, Z(py)], [X(168 - W), YB, Z(py)]);
    for (const px of [...xs].reverse()) r.push([X(Math.min(168 - W, Math.max(a0 + W, px))), YB + (si ? Math.max(0, H(px, py) - W) : 0), Z(py)]);
    r.push([X(a0 + W), YB, Z(py)]);
    return r.reverse(); // הכיוון שנותן נפח חיובי
  });
  b.cur = 'roof'; b.roofUp = true;
  b.loft(rings, 'mat');
  const q = 0.4 + l; b.box(X(58), YB + H(58, 33) + 0.4, Z(33), 30 * q, 1.6, 12 * q, 'glass'); // פנס האור שמעל החצר
  b.cur = 'body'; b.roofUp = false;
}
