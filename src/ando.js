// טדאו אנדו: שלושה פרויקטים, כל אחד במטרים. המכוונים משנים את הבניין סביב המידות האמיתיות.
import { frame, row } from './kit.js';
const PI = Math.PI;

// כנסיית האור, איברקי, 1989. שלוש קוביות של 5.9 מ': 5.9 × 17.7 × 5.9 (המקור: ויקיפדיה האנגלית).
export function light(b) {
  const { v, a, l, m } = b.d;
  const W = 5.9, D = 17.7, H = 5.9 * (0.73 + 0.3 * v), t = 0.38, rt = 0.3, hw = H - rt;
  const bands = { n: Math.round(m * 6), e: 0.025, h: 0.05 };
  const n = 1 + Math.round((1 - v) * 3), gap = 0.3 + 0.9 * (1 - v), seg = (D - (n - 1) * gap) / n;
  // הפנים: רצפה שיורדת במדרגות אל הצלב, ספסלים משני צדי המעבר, ושולחן המזבח
  const ns = 6, sd = (D - 2 * t - 3) / ns;
  for (let k = 0; k < ns; k++) {
    const z0 = -D / 2 + t + k * sd, fy = 0.16 * (ns - k);
    b.bx(-W / 2 + t, W / 2 - t, 0, fy, z0, z0 + sd, 'floor');
    if (k > 0) for (const s of [-1, 1]) b.box(s * 1.45, fy + 0.25, z0 + sd / 2, 1.9, 0.5, 0.5, 'wood');
  }
  b.box(0, 0.45, D / 2 - t - 1.6, 1.4, 0.9, 0.6, 'wood');
  for (let i = 0; i < n; i++) {
    const z = -D / 2 + seg / 2 + i * (seg + gap);
    const slots = row(Math.max(0, Math.round((a * 6 - 1) * (seg / D))), seg * 0.8, { w: 0.25 + 0.6 * a, h: hw * 0.7, v: hw * 0.15 });
    b.wall({ x: W / 2 - t / 2, z, rot: PI / 2, len: seg, h: hw, t, holes: slots, bands });
    // בקיר המערבי: הפתח המזוגג שדרכו חודר הקיר האלכסוני
    b.wall({ x: -W / 2 + t / 2, z, rot: -PI / 2, len: seg, h: hw, t, holes: i === 0 ? [{ u: -seg / 2 + 3.2, w: 2.4, h: hw - 0.5, v: 0.1 }] : slots, bands });
    b.lid(0, hw, z, W, rt, seg, t, 'mat');
  }
  b.wall({ z: -D / 2 + t / 2, rot: PI, len: W, h: hw, t, bands });
  // קיר הצלב: ארבעה רבעים, והחריץ ביניהם הוא האור
  const g = 0.06 + 0.15 * l, hy = hw * 0.62, z = D / 2 - t / 2, sx = W / 2 - g / 2;
  for (const s of [-1, 1]) {
    b.box(s * (g / 2 + sx / 2), (hy - g / 2) / 2, z, sx, hy - g / 2, t);
    b.box(s * (g / 2 + sx / 2), (hy + g / 2 + hw) / 2, z, sx, hw - hy - g / 2, t);
  }
  b.box(0, hw / 2, z, g, hw, 0.1, 'glow');
  b.box(0, hy, z, W - 0.1, g, 0.1, 'glow');
  // הקיר החופשי, 15 מעלות לציר הקופסה, מעט נמוך מהתקרה
  b.box(0, (hw - 0.18) / 2, 0, 15, hw - 0.18, 0.2 + 0.2 * v, 'mat', frame(-W / 2 - 0.2, 0, -D / 2 + 4.6, PI / 2 - 0.26));
  // פיתוח השטח: מגרש פינתי, שביל גישה לאורך הקיר החופשי, ושלושה עצים. הערכה, לא מדידה.
  b.bx(-W / 2 - 3.4, W / 2 + 2.4, 0, 0.12, -D / 2 - 1.2, D / 2 + 1.2, 'ground');
  b.bx(-W / 2 - 3.2, -W / 2 - 1.6, 0, 0.2, -D / 2 - 1.2, D / 2 - 3, 'rock');
  for (const z of [-6, 0, 6]) b.cyl(W / 2 + 1.5, 0, z, 0.8, 2.6, 'green', { seg: 10 });
}

// בית אזומה (הבית הטורי בסומיושי), אוסקה, 1976. שלושה חלקים שווים, והאמצעי חצר פתוחה. המידות: הערכה.
export function azuma(b) {
  const { v, a, l, m } = b.d;
  const W = 3.3, D = 14.1, H = 5.9 * (0.75 + 0.27 * v), t = 0.2 + 0.1 * v, fh = H / 2;
  const court = Math.min(D * 0.6, (D / 3) * (0.5 + 0.72 * l)), gap = (1 - v) * 1.2, room = (D - court) / 2;
  const bands = { n: Math.round(m * 7), e: 0.02, h: 0.04 };
  const big = (y) => ({ w: W - 1.0, h: fh - 0.6, v: y + 0.15 }); // הזיגוג אל החצר
  for (const s of [-1, 1]) {
    const z = s * (court / 2 + room / 2 + gap);
    const facade = [{ w: 0.9 + 1.2 * a, h: 2.15 + a, v: 0.08 }]; // נישת הכניסה: הפתח היחיד לרחוב
    // הפנים: רצפת הקומה השנייה, ומחיצה שמפרידה חדר מחדר שירות
    b.box(0, fh, z, W - 2 * t, 0.16, room - 2 * t, 'floor');
    b.box(0, 0.05, z, W - 2 * t, 0.1, room - 2 * t, 'floor');
    b.box(0.3, fh + (H - 0.2 - fh) / 2, z - s * room * 0.18, W - 2 * t - 0.6, H - 0.4 - fh, 0.12, 'white');
    b.box(-0.6, fh + 0.3, z + s * room * 0.15, 1.3, 0.45, 1.9, 'wood'); // מיטה
    b.room({
      z, w: W, d: room, h: H - 0.2, t, bands, roof: 0.2, core: false,
      holes: { f: s > 0 ? facade : [big(0), big(fh)], b: s > 0 ? [big(0), big(fh)] : row(Math.round(a * 3), W * 0.7, { w: 0.5, h: 1.2, v: fh + 1 }) },
    });
    // קירות הצד ממשיכים לאורך החצר: הבית סגור לשכנים ופתוח לשמיים
    b.wall({ x: s * (W / 2 - t / 2), rot: (s * PI) / 2, len: court + 2 * gap, h: H, t, bands });
  }
  b.box(0, 0.06, 0, W - 2 * t, 0.12, court + 2 * gap); // רצפת החצר
  b.box(0.55, fh, 0, 1.0, 0.18, court + 2 * gap); // הגשר בין שני החלקים, פתוח לגשם
  const ns = 9;
  for (let k = 0; k < ns; k++) b.box(-0.85, ((k + 0.5) * fh) / ns, -court / 2 + 0.3 + (k * (court - 0.6)) / ns, 0.8, 0.14, (court - 0.6) / ns + 0.05); // המדרגות
  // פיתוח השטח: מגרש צר בין שני שכנים, ורחוב משני הקצוות. גושי השכנים נמוכים, רק טביעת רגל. הערכה.
  b.bx(-W / 2 - 1.8, W / 2 + 1.8, 0, 0.12, -D / 2 - 1.2, D / 2 + 1.2, 'ground');
  for (const sx of [-1, 1]) b.bx(sx * (W / 2 + 0.15), sx * (W / 2 + 1.8), 0, 0.5, -D / 2 + 0.3, D / 2 - 0.3, 'rock');
}

// הכנסייה על המים, טומאמו, הוקאידו, 1988. שני ריבועים חופפים, 15 מ' ו-10 מ', וקיר בצורת L. הגבהים: הערכה.
export function water(b) {
  const { v, a, l, m } = b.d;
  const S = 15, s = 10, H = 6.2 * (0.8 + 0.25 * v), t = 0.4, off = 3 + (1 - v) * 9;
  const bands = { n: Math.round(m * 6), e: 0.03, h: 0.05 };
  // הבריכה: שלוש מדרגות מים. באתר אורכה 80 מ'; כאן היא מקוצרת כדי שהבניין ייראה.
  const Y = 0.36; // מפלס הרצפה: נמוך ככל האפשר, כדי לחסוך חומר וזמן בהדפסה
  for (let k = 0; k < 3; k++) b.bx(-10, 10, 0, Y - 0.1 - k * 0.1, S / 2 + k * 6, S / 2 + (k + 1) * 6, 'water');
  b.bx(-15, 10, 0, Y, -S / 2 - 16, S / 2, 'ground');
  b.bx(-15, -10, 0, Y, S / 2, S / 2 + 18, 'ground');
  // אולם התפילה: שלושה קירות, והרביעי נפתח כולו אל המים
  const open = Math.min(S - 0.9, (S - 0.9) * (0.25 + 1.1 * a));
  // הפנים: רצפה שיורדת במדרגות אל המים, ושורות ספסלים מול הצלב
  for (let k = 0; k < 5; k++) {
    const z0 = -S / 2 + t + (k * (S - 2 * t)) / 5, fy = Y + 0.18 * (4 - k);
    b.bx(-S / 2 + t, S / 2 - t, Y, fy + 0.02, z0, z0 + (S - 2 * t) / 5, 'floor');
    if (k < 4) for (const sx of [-1, 1]) for (const dz of [0.7, 1.9]) b.box(sx * 3.4, fy + 0.25, z0 + dz, 5, 0.45, 0.5, 'wood');
  }
  b.room({ y: Y, w: S, d: S, h: H, t, bands, roof: 0.35, core: false, holes: { f: [{ w: open, h: H - 0.7, v: 0.1 }] } });
  if (a > 0.3) { // מסגרת הפלדה של קיר הזכוכית, בצורת צלב
    b.box(0, Y + H / 2, S / 2 - t / 2, 0.12, H - 0.5, 0.1, 'metal');
    b.box(0, Y + H * 0.55, S / 2 - t / 2, open, 0.12, 0.1, 'metal');
  }
  // הצלב במים
  const ch = 3.6 + 2.4 * l, cz = S / 2 + 9;
  b.box(0, ch / 2, cz, 0.25, ch, 0.25, 'metal');
  b.box(0, ch * 0.66, cz, ch * 0.5, 0.25, 0.25, 'metal');
  // הריבוע הקטן: כניסה מוגבהת, ומעליה קוביית זכוכית עם ארבעה צלבי בטון
  const cx = -off, czs = -S / 2 - off + 2.5, hb = H + 0.35;
  b.room({ x: cx, y: Y, z: czs, w: s, d: s, h: hb, t, bands, roof: 0.3, core: false, holes: { r: [{ u: 0, w: 1.6, h: 2.4, v: 0.1 }] } });
  // הפנים: מדרגות מעגליות שיורדות מקוביית הזכוכית אל האולם
  b.arc(cx, czs, 3.2, 0.3, 5.2, 0.25, Y, hb - 0.4, 'white');
  for (let k = 0; k < 12; k++) b.box(0, Y + hb - 0.6 - k * 0.5, 2.2, 0.9, 0.16, 1.6, 'floor', frame(cx, 0, czs, 0.5 + k * 0.42));
  const gh = 3.4 + 2.2 * l, gy = Y + hb + 0.3;
  b.cur = 'roof';
  b.box(cx, gy + gh / 2, czs, s - 2.2, gh, s - 2.2, 'glass');
  b.box(cx, gy + gh + 0.1, czs, s - 2, 0.2, s - 2, 'metal');
  for (let k = 0; k < 4; k++) {
    const F = frame(cx, gy, czs, (k * PI) / 2);
    b.box(0, gh * 0.5, s / 2 - 2.4, 0.5, gh * 0.92, 0.5, 'mat', F);
    b.box(0, gh * 0.62, s / 2 - 2.4, gh * 0.55, 0.5, 0.5, 'mat', F);
  }
  b.cur = 'body';
  // הקיר בצורת L: מסתיר את המלון, ומוביל את ההולך סביב הבניין
  const wt = 0.3 + 0.25 * v, wh = H * 0.9;
  b.wall({ x: -S / 2 - 5.5, y: Y, z: 6, rot: -PI / 2, len: 46, h: wh, t: wt, bands });
  b.wall({ x: -S / 2 - 5.5 + 12, y: Y, z: -S / 2 - 16.8, rot: PI, len: 24 + wt, h: wh, t: wt, bands });
}
