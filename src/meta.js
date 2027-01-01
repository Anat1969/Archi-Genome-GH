// מידע לסידור הטבלה: תקופה, אדריכל, סגנון ומקום.
// עובדה: שנות חיים, שנת הבניין, מדינה ויבשת. פרשנות: השיוך לסגנון, לתקופה ולתרבות.
export const PERIODS = [
  { name: 'העת העתיקה', span: 'עד המאה החמישית לספירה', to: 476 },
  { name: 'ימי הביניים', span: 'המאות 5 עד 14', to: 1400 },
  { name: 'הרנסנס והבארוק', span: '1400 עד 1750', to: 1750 },
  { name: 'המאה ה-19', span: '1750 עד 1900', to: 1900 },
  { name: 'המודרניזם המוקדם', span: '1900 עד 1945', to: 1945 },
  { name: 'המודרניזם המאוחר', span: '1945 עד 1975', to: 1975 },
  { name: 'האדריכלות העכשווית', span: 'מ-1975 ואילך', to: 9999 },
];
// לכל פריט בספרייה: האדריכל, שנותיו, הסגנון, התרבות, ומדינה ושנה כשהן חסרות בפריט עצמו.
const ITEM = {
  ando: { arch: 'טדאו אנדו', life: 'נולד ב-1941', style: 'מינימליזם בבטון', cult: 'יפן המודרנית' },
  corbu: { arch: 'לה קורבוזיה', life: '1887 עד 1965', style: 'מודרניזם', cult: 'אירופה המודרנית' },
  mies: { arch: 'מיס ון דר רוהה', life: '1886 עד 1969', style: 'מודרניזם', cult: 'אירופה וארצות הברית המודרניות' },
  wright: { arch: 'פרנק לויד רייט', life: '1867 עד 1959', style: 'אדריכלות אורגנית', cult: 'ארצות הברית המודרנית' },
  kahn: { arch: 'לואי קאהן', life: '1901 עד 1974', style: 'מודרניזם מונומנטלי', cult: 'מודרניזם מערבי בדרום אסיה', c: 'בנגלדש' },
  zumthor: { arch: 'פיטר זומתור', life: 'נולד ב-1943', style: 'מינימליזם חומרי', cult: 'אירופה העכשווית', c: 'שווייץ' },
  hadid: { arch: 'זאהה חדיד', life: '1950 עד 2016', style: 'דקונסטרוקטיביזם', cult: 'אדריכלות גלובלית', c: "אזרבייג'ן" },
  gehry: { arch: 'פרנק גרי', life: '1929 עד 2025', style: 'דקונסטרוקטיביזם', cult: 'אדריכלות גלובלית', c: 'ספרד' },
  sanaa: { arch: "SANAA: קזויו סג'ימה וריואה נישיזאווה", life: 'המשרד נוסד ב-1995', style: 'מינימליזם קל', cult: 'אדריכלות גלובלית', c: 'ארצות הברית' },
  barragan: { arch: 'לואיס באראגן', life: '1902 עד 1988', style: 'מודרניזם אזורי', cult: 'מקסיקו המודרנית', c: 'מקסיקו' },
  brutalism: { arch: 'קלמן, מקינל ונואלס', life: 'המשרד נוסד ב-1962', style: 'ברוטליזם', cult: 'ארצות הברית המודרנית', c: 'ארצות הברית' },
  telaviv: { arch: 'זאב רכטר', life: '1899 עד 1960', style: 'הסגנון הבינלאומי', cult: 'היישוב העברי', c: 'ישראל' },
  gothic: { arch: 'בנאים לא ידועים', life: '', style: 'גותיקה', cult: 'צרפת של ימי הביניים', c: 'צרפת', yr: 1220 },
  greek: { arch: 'בנאים לא ידועים', life: '', style: 'הבית היווני הקלאסי', cult: 'יוון הקלאסית', c: 'יוון', yr: -350 },
  roman: { arch: 'בנאים לא ידועים', life: '', style: 'הבית הרומי', cult: 'רומא העתיקה', c: 'איטליה', yr: 60 },
  renaissance: { arch: 'אנדראה פלדיו', life: '1508 עד 1580', style: 'רנסנס', cult: 'איטליה של הרנסנס', c: 'איטליה', yr: 1567 },
  gothichouse: { arch: 'בנאים לא ידועים', life: '', style: 'גותיקה', cult: 'צרפת של ימי הביניים', c: 'צרפת', yr: 1310 },
  artscrafts: { arch: 'פיליפ וב', life: '1831 עד 1915', style: 'ארטס אנד קרפטס', cult: 'אנגליה הוויקטוריאנית', c: 'אנגליה', yr: 1859 },
  chinese: { arch: 'בנאים לא ידועים', life: '', style: 'בית החצר הסיני', cult: "סין של שושלת צ'ינג", c: 'סין', yr: 1850 }, // השנה המדויקת לא ידועה; 1850 מציין את התקופה
  cairo: { arch: 'בנאים לא ידועים', life: '', style: 'בית החצר האסלאמי', cult: "קהיר העות'מאנית", c: 'מצרים', yr: 1637 },
  fes: { arch: 'בנאים לא ידועים', life: '', style: 'בית החצר המרוקאי', cult: 'פאס, המערב האסלאמי', c: 'מרוקו', yr: 1650 },
  japanese: { arch: 'בנאים לא ידועים', life: '', style: 'הבית היפני המסורתי', cult: 'יפן המסורתית', c: 'יפן', yr: 1880 },
};
const LANDS = {
  'יפן': ['אסיה', 'מזרח אסיה'], 'סין': ['אסיה', 'מזרח אסיה'], 'מצרים': ['אפריקה', 'צפון אפריקה'], 'מרוקו': ['אפריקה', 'צפון אפריקה'], 'בנגלדש': ['אסיה', 'דרום אסיה'], "אזרבייג'ן": ['אסיה', 'הקווקז'], 'ישראל': ['אסיה', 'המזרח התיכון'],
  'שווייץ': ['אירופה', 'מרכז אירופה'], 'צרפת': ['אירופה', 'מערב אירופה'], 'אנגליה': ['אירופה', 'מערב אירופה'], 'ספרד': ['אירופה', 'אגן הים התיכון'], 'איטליה': ['אירופה', 'אגן הים התיכון'], 'יוון': ['אירופה', 'אגן הים התיכון'],
  'ארצות הברית': ['אמריקה', 'צפון אמריקה'], 'מקסיקו': ['אמריקה', 'אמריקה הלטינית'],
};
export function metaOf(e) {
  const m = ITEM[e.id] || {}, country = m.c || String(e.place || '').split(', ').pop(), yr = m.yr ?? (Number(e.year) || 0), land = LANDS[country] || ['לא ידוע', ''];
  return { arch: m.arch || e.sub, life: m.life || '', style: m.style || e.sub, cult: m.cult || '', country, continent: land[0], region: land[1], yr, period: PERIODS.find((p) => yr <= p.to) };
}
// קבוצה לכל מודל, לפי אופן הסידור. key מזהה, title הכותרת, order מקום הקבוצה. הפירוט נבנה מכל חברי הקבוצה.
export const SORTS = [['fam', 'קנה מידה'], ['period', 'תקופה'], ['arch', 'אדריכל'], ['style', 'סגנון'], ['place', 'מקום']];
const uniq = (a) => [...new Set(a.filter(Boolean))];
const years = (ms) => { const y = ms.map((m) => m.yr), f = (n) => (n < 0 ? `${-n} לפנה"ס` : String(n)), a = Math.min(...y), b = Math.max(...y); return a === b ? f(a) : `${f(a)} עד ${f(b)}`; };
export function groupRows(rows, mode) {
  const key = { period: (m) => m.period.name, arch: (m) => m.arch, style: (m) => m.style, place: (m) => m.continent + ' · ' + m.country }[mode];
  const out = rows.map((x) => ({ ...x, m: metaOf(x.e) })), groups = new Map();
  for (const x of out) { const k = key(x.m); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(x); }
  for (const [k, list] of groups) {
    const ms = list.map((x) => x.m), m = ms[0];
    const detail = {
      period: () => `${m.period.span} · תרבויות: ${uniq(ms.map((q) => q.cult)).join(', ')}`,
      arch: () => [m.life, `סגנון: ${uniq(ms.map((q) => q.style)).join(', ')}`, `בניינים: ${years(ms)}`].filter(Boolean).join(' · '),
      style: () => `${years(ms)} · אדריכלים: ${uniq(ms.map((q) => q.arch)).join(', ')}`,
      place: () => `${m.region} · תרבות: ${uniq(ms.map((q) => q.cult)).join(', ')}`,
    }[mode]();
    const order = mode === 'period' ? PERIODS.indexOf(m.period) : mode === 'place' ? 0 : Math.min(...ms.map((q) => q.yr));
    for (const x of list) x.g = { key: k, title: k, detail, order, n: list.length };
  }
  return out.sort((x, y) => x.g.order - y.g.order || x.g.key.localeCompare(y.g.key, 'he') || x.m.yr - y.m.yr);
}
