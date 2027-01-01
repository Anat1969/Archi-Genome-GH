// וילה רוטונדה (וילה אלמריקו קפרה), ויצ'נזה. אנדראה פלדיו, החל ב-1567; הושלמה בידי וינצ'נצו סקמוצי.
// עובדה: המידות שפלדיו כתב על הלוח ב"ארבעת הספרים על האדריכלות", 1570, ברגל ויצ'נטינית (0.357 מ'):
//        אולם עגול בקוטר 30, חדרים גדולים 26 על 15, חדרים קטנים 15 על 11, מבואות ברוחב 6, אכסדרות 30 על 12,
//        מדרגות באורך 22, קומת מסד בגובה 10, עמודים בגובה 18, חדרים בגובה 21.5, קומת גג בגובה 7.
// חשוב:  זו התוכנית האידיאלית של פלדיו, ולא מדידה של הבניין שנבנה. בבניין עצמו הכיפה נמוכה ומדורגת, והגג שטוח יותר.
// השערה: עובי הקירות (פלדיו לא כתב אותו; כאן הם דקים ממה שנבנה, כדי לחסוך חומר), חלוקת העמודים, גובה הכיפה מבחוץ,
//        והמדרגות הפנימיות במשולשים שבין האולם לחדרים. המספרים שעל הלוח לא נסגרים בדיוק: נשמר ריבוע של 66 רגל,
//        וההפרש נבלע במבואות שבציר צפון-דרום. אורך המדרגות קוצר ב-5 ס"מ, כדי שהמודל ייכנס למגש ב-1:210.
// ארבעה חלקים שמודפסים כל אחד על תחתית שטוחה: מסד עם ארבע האכסדרות, קומת המגורים, קומת הגג, והגג עם הכיפה.
// ארבע האכסדרות עומדות על המסד כמו ארבע חזיתות מקדש, וביניהן יורדים שלושת החלקים האחרים: האדריכלות היא שמכוונת אותם.
// הגג והגמלונים חלולים מלמטה, בתעלות שהתקרה שלהן בשיפוע של 45 מעלות, כך שאין צורך בתמיכות.
export function rotonda(b) {
  const { v, a, l, m } = b.d;
  const f = 0.357; // רגל ויצ'נטינית במטרים. כל המידות מכאן והלאה ברגליים.
  const s = 0.82 + 0.3 * v, da = Math.min(0.7 + 1.2 * a, 1.5), wl = 0.5 + l, ev = 0.7 + 0.4 * m;
  const HB = 33, PW = 15, SL = 21.85, te = 0.85, ti = 0.6, tc = 0.8, ts = 0.45, K = 0.07 / f;
  const B = 10 * s, M = B + 21.75 * s, A = M + 8 * s, SP = B + 40 * s; // רצפת המגורים, ראש הכרכוב, ראש קומת הגג, בסיס הכיפה
  const RI = 15, RO = 15.7;

  // ארבעה כיוונים: u לרוחב החזית, w המרחק מהמרכז החוצה
  const R = (k, u, w) => (k === 0 ? [u, w] : k === 1 ? [w, -u] : k === 2 ? [-u, -w] : [-w, u]);
  const BX = (k, u1, u2, w1, w2, y1, y2, c = 'mat') => {
    if (u2 - u1 < 1e-6 || w2 - w1 < 1e-6 || y2 - y1 < 1e-6) return;
    const [xa, za] = R(k, u1, w1), [xb, zb] = R(k, u2, w2);
    b.bx(Math.min(xa, xb) * f, Math.max(xa, xb) * f, y1 * f, y2 * f, Math.min(za, zb) * f, Math.max(za, zb) * f, c);
  };
  const P3 = (k, u, y, w) => { const [x, z] = R(k, u, w); return [x * f, y * f, z * f]; };
  // גוף קמור בין שני חתכים. הכיוון נקבע כאן, כך שהנפח תמיד חיובי.
  const solid = (k, r0, r1, c = 'mat') => {
    let A0 = r0.map((p) => P3(k, ...p)), A1 = r1.map((p) => P3(k, ...p));
    const n = [0, 0, 0], cen = (r) => r.reduce((t, p) => [t[0] + p[0], t[1] + p[1], t[2] + p[2]], [0, 0, 0]);
    A0.forEach((p, i) => { const q = A0[(i + 1) % A0.length]; n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]); });
    const c0 = cen(A0), c1 = cen(A1);
    if (n[0] * (c1[0] - c0[0]) + n[1] * (c1[1] - c0[1]) + n[2] * (c1[2] - c0[2]) > 0) { A0 = A0.slice().reverse(); A1 = A1.slice().reverse(); }
    b.loft([A0, A1], c);
  };
  const P2 = (pts) => pts.map(([x, z]) => [x * f, z * f]);
  const circ = (r, n = 48) => Array.from({ length: n }, (_, i) => [r * Math.cos((i * 2 * Math.PI) / n), r * Math.sin((i * 2 * Math.PI) / n)]);
  const sq = (h) => [[-h, -h], [h, -h], [h, h], [-h, h]];
  const prism = (pts, y1, y2, c, holes = []) => b.prism(P2(pts), y1 * f, (y2 - y1) * f, c, holes.map(P2));
  // קיר עם פתחים: עמודים מלאים, אדן מתחת לכל פתח ומשקוף מעליו. הציר הארוך הוא u או w.
  const W = (k, u1, u2, w1, w2, y1, y2, ops, ax = 'u', c = 'mat') => {
    const box = (p, q, ya, yb) => (ax === 'u' ? BX(k, p, q, w1, w2, ya, yb, c) : BX(k, u1, u2, p, q, ya, yb, c));
    let p = ax === 'u' ? u1 : w1; const end = ax === 'u' ? u2 : w2;
    for (const [o1, o2, sill, head] of ops.slice().sort((x, y) => x[0] - y[0])) { box(p, o1, y1, y2); box(o1, o2, y1, sill); box(o1, o2, head, y2); p = o2; }
    box(p, end, y1, y2);
  };
  // חתך של גג חלול: רצועות קמורות. מעל כל תעלה תקרה בשיפוע של 45 מעלות, ובין התעלות צלעות דקות שעומדות על המגש.
  const saw = (E, e0, tn, skin, fin, eS, xm) => {
    const top = (e) => e0 + tn * e, Q = [[[0, 0], [eS, 0], [eS, top(eS)], [0, top(0)]]];
    let e = eS;
    while (E - fin - e > 0.8) {
      let x = Math.min(xm, E - fin - e), y0 = top(e + x) - skin - x;
      if (y0 < 0) { x = Math.min(x, (top(e) - skin) / (1 - tn)); y0 = 0; }
      if (x < 0.5) { Q.push([[e, 0], [e + 0.5, 0], [e + 0.5, top(e + 0.5)], [e, top(e)]]); e += 0.5; continue; }
      Q.push([[e, y0], [e + x, y0 + x], [e + x, top(e + x)], [e, top(e)]]);
      Q.push([[e + x, 0], [e + x + fin, 0], [e + x + fin, top(e + x + fin)], [e + x, top(e + x)]]);
      e += x + fin;
    }
    if (E - e > 1e-6) Q.push([[e, 0], [E, 0], [E, top(E)], [e, top(e)]]);
    return Q;
  };

  // === החלק הראשון: המסד וארבע האכסדרות ===
  const GE = (45 + SL) * f; b.bx(-GE, GE, -0.01, 0, -GE, GE, 'ground');
  prism(sq(HB), 0, B - ts, 'c2', [sq(HB - te)]); // קירות המסד
  prism(circ(RO), 0, B - ts, 'c2', [circ(RI)]); // הטבעת שמתחת לאולם העגול
  const nS = 20, rise = B / nS, tr = SL / nS, ribs = [1, 2, 3, 4].map((i) => -(PW - tc) + (i * 2 * (PW - tc)) / 5);
  const gab = saw(PW, 0.5, 0.4, 0.6, 0.5, 1.6, 2.4), gTop = 0.5 + 0.4 * PW;
  for (let k = 0; k < 4; k++) {
    // המדרגות: עשרים מדרגות בין שני קירות לחי. מתחתן צלעות, כדי לא למלא את הגוש.
    for (const sg of [-1, 1]) BX(k, sg > 0 ? PW - tc : -PW, sg > 0 ? PW : -PW + tc, 45, 45 + SL, 0, B, 'c2');
    for (const u of ribs) {
      solid(k, [[u - 0.25, 0, 45 + SL], [u - 0.25, 0, 45], [u - 0.25, B - ts, 45]], [[u + 0.25, 0, 45 + SL], [u + 0.25, 0, 45], [u + 0.25, B - ts, 45]], 'c2');
      BX(k, u - 0.25, u + 0.25, HB, 45, 0, B - ts, 'c2');
    }
    for (let i = 0; i < nS; i++) BX(k, -(PW - tc), PW - tc, 45 + SL - (i + 1) * tr, 45 + SL - i * tr, Math.max(0, (i + 1) * rise - 0.8), (i + 1) * rise, 'floor');
    // הבמה של האכסדרה ורצפתה
    BX(k, -PW, PW, 45 - tc, 45, 0, B - ts, 'c2');
    for (const sg of [-1, 1]) BX(k, sg > 0 ? PW - 1 : -PW, sg > 0 ? PW : -PW + 1, HB, 45, 0, B - ts, 'c2');
    BX(k, -PW, PW, HB, 45, B - ts, B, 'floor');
    // קיר החזית שמאחורי העמודים: דלת באמצע ושני חלונות. הוא עולה עד ראש קומת הגג, ומכוון את שלושת החלקים שיורדים לצידו.
    const dw = 2.5 * da, ww = 1.75 * da;
    BX(k, -PW, PW, HB - te, HB, B - ts, B);
    W(k, -PW, PW, HB - te, HB, B, M, [[-10 - ww, -10 + ww, B + 3 * s, B + 11.5 * s], [-dw, dw, B, B + 11 * s], [10 - ww, 10 + ww, B + 3 * s, B + 11.5 * s]]);
    BX(k, -PW, PW, HB - te, HB, M, A);
    BX(k, -6, 6, HB - te, HB, A, A + 0.5); // פין: ראש הקיר נכנס לשקע שבשולי הגג
    // קירות הצד של האכסדרה, ובכל אחד קשת
    const ar = 3 * Math.min(da, 1.2), y9 = B + 9 * s, wc = 38.5;
    for (const sg of [-1, 1]) {
      const u1 = sg > 0 ? PW - 1 : -PW, u2 = u1 + 1;
      BX(k, u1, u2, HB, wc - ar, B, M); BX(k, u1, u2, wc + ar, 44, B, M); BX(k, u1, u2, wc - ar, wc + ar, y9 + ar, M);
      for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
        const p = (j) => [wc + side * ar * Math.cos((j * Math.PI) / 8), y9 + ar * Math.sin((j * Math.PI) / 8)];
        const t = [[wc + side * ar, y9 + ar], p(i), p(i + 1)];
        solid(k, t.map(([w, y]) => [u1, y, w]), t.map(([w, y]) => [u2, y, w]));
      }
    }
    // שישה עמודים יוניים, ומעליהם קורת הכרכוב
    for (const u of [-14, -8.45, -2.9, 2.9, 8.45, 14]) { const [x, z] = R(k, u, 44); b.cyl(x * f, B * f, z * f, 1 * f, 18 * s * f, 'white', { seg: 14, top: 0.85 * f }); }
    BX(k, -PW, PW, 43, 45, B + 18 * s, M, 'white');
    // הגמלון: לוח חזית משולש, ומאחוריו גג חלול
    solid(k, [[-PW, M, 44], [PW, M, 44], [PW, M + 0.5, 44], [0, M + gTop, 44], [-PW, M + 0.5, 44]], [[-PW, M, 45], [PW, M, 45], [PW, M + 0.5, 45], [0, M + gTop, 45], [-PW, M + 0.5, 45]], 'white');
    for (const sg of [-1, 1]) for (const q of gab) solid(k, q.map(([e, y]) => [sg * (PW - e), M + y, HB]), q.map(([e, y]) => [sg * (PW - e), M + y, 44]), 'c2');
  }
  for (const [x, z, h] of [[-44, -44, 5.5], [44, -42, 5], [-42, 45, 5], [45, 41, 6]]) b.tree(x * f, z * f, h, 0);

  // === החלק השני: קומת המגורים, בדיוק לפי תוכנית פלדיו ===
  b.cur = 'mid';
  const notched = [0, 1, 2, 3].flatMap((k) => [[-HB, HB], [-(PW + K), HB], [-(PW + K), HB - te - K], [PW + K, HB - te - K], [PW + K, HB]].map(([u, w]) => R(k, u, w)));
  prism(notched, B - ts, B, 'floor');
  const xw = 2 * da; // חצי רוחב של חלון בחזית
  for (let k = 0; k < 4; k++) for (const sg of [-1, 1]) {
    const u1 = sg > 0 ? PW + K : -HB, u2 = sg > 0 ? HB : -(PW + K);
    W(k, u1, u2, HB - te, HB, B, M, [[sg * 24 - xw, sg * 24 + xw, B + 3 * s, B + 12.5 * s]]);
  }
  // הקירות הפנימיים. k=0 דרום ו-k=2 צפון: החדרים הגדולים בחזיתות האלה, והקטנים לצד המבואות שבציר מזרח-מערב.
  const dh = B + 9 * s, dd = 1.75 * Math.min(da, 1.3), door = (c) => [[c - dd, c + dd, B, dh]];
  for (const k of [0, 2]) for (const sg of [-1, 1]) {
    const o = (p, q) => (sg > 0 ? [p, q] : [-q, -p]), dr = door(sg * 24);
    W(k, ...o(4.875 - ti / 2, 4.875 + ti / 2), 14.6, HB - te - K, B, M, door(24), 'w'); // קיר המבואה שבציר צפון-דרום
    W(k, ...o(5.175, HB - te), 15.875 - ti / 2, 15.875 + ti / 2, B, M, dr); // בין החדר הגדול לקטן
    W(k, ...o(15, HB - te - K), 3.625 - ti / 2, 3.625 + ti / 2, B, M, dr); // קיר המבואה שבציר מזרח-מערב
    BX(k, ...o(15.875 - ti / 2, 15.875 + ti / 2), 3.925, 15.575, B, M); // הדופן הפנימית של החדר הקטן
    // המדרגות שבמשולש שבין האולם העגול לחדרים
    for (let i = 0; i < 10; i++) BX(k, ...o(15.25 - 0.65 * (i + 1), 15.25 - 0.65 * i), 13.7, 15.575, B, B + (i + 1) * s, 'wood');
  }
  // קיר האולם העגול, עם ארבעה פתחים אל המבואות
  const rc = ((RI + RO) / 2) * f, oa = Math.asin((2.5 * Math.min(da, 1.3)) / ((RI + RO) / 2));
  for (let q = 0; q < 4; q++) {
    b.arc(0, 0, rc, (q * Math.PI) / 2 + oa, ((q + 1) * Math.PI) / 2 - oa, (RO - RI) * f, B * f, (M - B) * f, 'mat');
    b.arc(0, 0, rc, (q * Math.PI) / 2 - oa - 0.02, (q * Math.PI) / 2 + oa + 0.02, (RO - RI) * f, (B + 11 * s) * f, (M - B - 11 * s) * f, 'mat');
  }

  // === החלק השלישי: קומת הגג. האולם העגול עובר דרכה עד הכיפה. ===
  b.cur = 'roof'; b.roofUp = true;
  const ta = 0.45, aw = 1.5 * da, sill = A - Math.min(3.5 * wl, 5) * s;
  prism(notched, M, M + ta, 'floor', [circ(RI)]);
  for (let k = 0; k < 4; k++) for (const sg of [-1, 1]) {
    const u1 = sg > 0 ? PW + K : -HB, u2 = sg > 0 ? HB : -(PW + K);
    BX(k, u1, sg * 24 - aw, HB - te, HB, M + ta, A); BX(k, sg * 24 + aw, u2, HB - te, HB, M + ta, A); BX(k, sg * 24 - aw, sg * 24 + aw, HB - te, HB, M + ta, sill); // חלון שנפתח עד ראש הקיר: הגג סוגר אותו
  }
  prism(circ(RO), M + ta, A, 'mat', [circ(RI)]);
  b.roofUp = false;

  // === החלק הרביעי: הגג והכיפה ===
  b.cur = 'top';
  const aE = HB + ev, E = aE - RO, eS = ev + te + K + 0.5, roof = saw(E, 0.5, 0.45, 0.6, 0.5, eS, 2.6), rTop = 0.5 + 0.45 * E, pk = 6 + K;
  const edge = [[[0, 0], [ev - K, 0], [ev - K, 0.5 + 0.45 * (ev - K)], [0, 0.5]], [[ev - K, 0.5 + K], [ev + te + K, 0.5 + K], [ev + te + K, 0.5 + 0.45 * (ev + te + K)], [ev - K, 0.5 + 0.45 * (ev - K)]], [[ev + te + K, 0], [eS, 0], [eS, 0.5 + 0.45 * eS], [ev + te + K, 0.5 + 0.45 * (ev + te + K)]]];
  for (let k = 0; k < 4; k++) {
    const ring = (q, uf) => q.map(([e, y]) => [uf(e), A + y, aE - e]);
    roof.forEach((q, i) => {
      if (i) return solid(k, ring(q, (e) => -(aE - e)), ring(q, (e) => aE - e), 'c2');
      // רצועת השוליים: באמצע כל חזית שקע לפין של קיר האכסדרה
      solid(k, ring(q, (e) => -(aE - e)), ring(q, () => -pk), 'c2'); solid(k, ring(q, () => pk), ring(q, (e) => aE - e), 'c2');
      for (const p of edge) solid(k, ring(p, () => -pk), ring(p, () => pk), 'c2');
    });
  }
  prism(sq(RO), A + rTop - 0.6, A + rTop, 'c2', [circ(RO - 0.05)]); // מכסה דק על הפינות שבין הגג המרובע לתוף העגול
  prism(circ(RO), A, SP - 0.6, 'mat', [circ(RI)]); // התוף
  // הכיפה: חצי כדור מבחוץ. מבפנים חצי כדור עד 54 מעלות, ומשם חרוט אל פתח הפנס, כך שהיא נסגרת בלי תמיכות.
  const RD = 16, rl = 5.6, bore = Math.min(3.4 * wl, 4.4), lam = (54 * Math.PI) / 180, rb = RI * Math.cos(lam), hb = RI * Math.sin(lam);
  const dome = [[RO, SP - 0.6], [RD, SP]], t1 = Math.acos(rl / RD);
  for (let i = 1; i <= 14; i++) dome.push([RD * Math.cos((t1 * i) / 14), SP + RD * Math.sin((t1 * i) / 14)]);
  dome.push([rl, SP + 20], [bore, SP + 20], [bore, SP + hb + (rb - bore) / Math.tan(lam)]);
  for (let i = 12; i >= 0; i--) dome.push([RI * Math.cos((lam * i) / 12), SP + RI * Math.sin((lam * i) / 12)]);
  dome.push([RI, SP - 0.6]);
  b.lathe(dome.map(([r, y]) => [r * f, y * f]), 0, 0, 'c2', 48);
  b.cur = 'body';
}
