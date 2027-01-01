// תיק ההשוואות: מסמך אחד לקריאה ולעריכה, שנבנה מהנתונים העדכניים של האפליקציה.
import { DIALS, PAIRS, KINDS, ENTRIES, similarity } from './data.js';
const by = (uid) => ENTRIES.find((e) => e.uid === uid);
const r1 = (n) => (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10);
export const pairsOf = (kind) => PAIRS.map((p, i) => ({ ...p, i, A: by(p.a), B: by(p.b) })).filter((p) => p.A && p.B && (!kind || p.kind === kind));
// הכותרת מחושבת מהנתונים: איזה סוג תובנה שולט באוסף, ומה הזוג הרחוק ביותר.
export function headline() {
  const all = pairsOf(), far = all.map((p) => ({ p, s: similarity(p.A.dna, p.B.dna) })).sort((x, y) => x.s - y.s)[0];
  const top = KINDS.map((k) => ({ k, n: all.filter((p) => p.kind === k.key).length })).sort((x, y) => y.n - x.n)[0];
  return `${all.length} השוואות, ורובן ${top.k.name}: הגנום מתגלה כששני בניינים עונים על אותה שאלה. הרחוקים ביותר: ${far.p.A.label} ו${far.p.B.label}, ${far.s}% דמיון.`;
}
export function atlasHtml(date) {
  const fact = (e) => `${e.label} (${e.titleEn}), ${e.sub}, ${e.place}${e.place ? ', ' : ''}${e.year}. ${r1(e.dims[0])} × ${r1(e.dims[1])} מ', גובה ${r1(e.dims[2])} מ'.`;
  const sec = KINDS.map((k) => {
    const list = pairsOf(k.key);
    return `<h2 style="border-right:10px solid ${k.color};padding-right:10px">${k.name}: ${list.length} השוואות</h2><p class="def">${k.def}</p>` + list.map((p, n) => `
      <h3>${n + 1}. ${p.A.label} מול ${p.B.label}</h3>
      <p><b>השאלה:</b> ${p.q}.</p>
      <p><b>עובדה:</b> ${fact(p.A)}<br>${fact(p.B)}</p>
      <table><tr><th>מכוון</th><th>${p.A.label}</th><th>${p.B.label}</th><th>פער</th></tr>
      ${DIALS.map((d, i) => `<tr><td><b>${d.name}</b></td><td>${p.A.dna[i]}</td><td>${p.B.dna[i]}</td><td>${Math.abs(p.A.dna[i] - p.B.dna[i])}</td></tr>`).join('')}
      <tr><td colspan="3"><b>דמיון בין שני הגנומים</b></td><td><b>${similarity(p.A.dna, p.B.dna)}%</b></td></tr></table>
      <p class="story"><b>פרשנות:</b> ${p.story}</p>${p.points ? `<table><tr><th></th><th>${p.A.label}</th><th>${p.B.label}</th></tr>${p.points.map(([k, x, y]) => `<tr><td><b>${k}</b></td><td>${x}</td><td>${y}</td></tr>`).join('')}</table>` : ''}`).join('');
  }).join('');
  return `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>ארכי־גנום: תיק ההשוואות</title><style>
    body{font-family:Heebo,Arial,sans-serif;direction:rtl;max-width:780px;margin:30px auto;padding:0 20px;line-height:1.6;color:#111}
    h1{font-size:30px;margin:0 0 6px}h2{font-size:22px;margin:34px 0 4px}h3{font-size:17px;margin:22px 0 4px}
    p{margin:4px 0}.def,.meta{color:#555}.lead{font-size:18px;background:#fff3b0;padding:8px 12px}
    table{border-collapse:collapse;margin:8px 0;width:100%}td,th{border:1px solid #ccc;padding:4px 10px;text-align:right}th{background:#f3f3f0}
    .story{background:#f6f6f4;padding:8px 12px}@media print{h2{page-break-before:always}}</style></head><body>
    <h1>תיק ההשוואות של ארכי־גנום</h1>
    <p class="meta">הופק מהאפליקציה בתאריך ${date}. <a href="https://archi-genome-gh.vercel.app/?v=compare">לפתיחת ההשוואות באפליקציה</a></p>
    <p class="lead"><b>${headline()}</b></p>
    <p><b>איך לקרוא:</b> גנום אדריכלי הוא ארבעה מכוונים, מ-0 עד 100: ${DIALS.map((d) => `<b>${d.name}</b> (${d.low} עד ${d.high})`).join(', ')}.</p>
    <p><b>מה עובדה ומה פרשנות:</b> שמות, מקומות, שנים ומידות הם עובדה. ערכי המכוונים והסיפור של כל השוואה הם פרשנות, ומסומנים כך.</p>
    <p><b>ארבעת התיקים:</b> ${KINDS.map((k) => `<b>${k.name}</b>, ${k.def}`).join(' ')}</p>
    ${sec}</body></html>`;
}
