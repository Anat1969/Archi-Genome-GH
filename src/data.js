// ארבעת המכוונים. לכל מכוון: שני קטבים, ומה הוא עושה למודל.
export const DIALS = [
  {
    key: 'v', name: 'נפח', low: 'מפורק', high: 'מונוליתי', color: '#1f1f1f',
    does: 'מאחד את המסה לגוף אחד, או מפרק אותה לחלקים.',
  },
  {
    key: 'a', name: 'פתח', low: 'אטום', high: 'שקוף', color: '#2f6fb3',
    does: 'מרחיב את הפתחים בחזיתות ומדלל את הקירות.',
  },
  {
    key: 'l', name: 'אור', low: 'אחיד', high: 'דרמטי', color: '#d99a00',
    does: 'מעמיק את הצל בפתחים, מרחיב חריצי אור ומנמיך את השמש.',
  },
  {
    key: 'm', name: 'חומריות', low: 'מופשט', high: 'חומרי', color: '#a4562f',
    does: 'מוסיף שכבות ותבליט לקירות, ומחזק את גוון החומר.',
  },
];

// עובדה: שם, בניין, מקום ושנה. פרשנות: ערכי הגנום והמשפט המסכם.
// work: פרויקט העוגן, שממנו נגזרת צורת המודל. also: פרויקטים נוספים שבהם ניכרת אותה שפה.
// measured: המידות הראשיות של המודל לפי מידות הבניין. בלי הסימון: המידות הן הערכה.
// file: תמונה חופשית של פרויקט העוגן בוויקישיתוף. ריק: לא נמצאה תמונה חופשית מאומתת.
export const LIBRARY = [
  {
    id: 'ando', cls: 'public', measured: true, file: 'Ibaraki Kasugaoka Church light cross.jpg', wiki: 'Church_of_the_Light',
    also: "בית אזומה, אוסקה, 1976; הכנסייה על המים, הוקאידו, 1988", kind: 'אדריכל', name: 'טדאו אנדו', type: 'ando',
    typology: 'קופסת בטון וחריץ אור',
    work: 'כנסיית האור, איברקי, 1989',
    dna: [90, 15, 95, 85], color: '#a9a8a4',
    thesis: 'מסה סגורה שהאור חותך.',
    // שלושה פרויקטים של אותו אדריכל: מה נשאר קבוע בגנום, ומה משתנה מבניין לבניין.
    projects: [
      { key: 'light', cls: 'house', type: 'ando', title: 'כנסיית האור', place: 'איברקי, אוסקה, יפן', year: 1989, dna: [90, 15, 95, 85], measured: true,
        file: 'Ibaraki Kasugaoka Church light cross.jpg', wiki: 'Church_of_the_Light', story: 'קופסה אחת, וצלב של אור במקום חלון.' },
      { key: 'azuma', cls: 'house', type: 'azuma', title: 'בית אזומה', place: 'סומיושי, אוסקה, יפן', year: 1976, dna: [95, 5, 70, 90], measured: false,
        file: 'Azuma house.JPG', wiki: 'Row_House_in_Sumiyoshi', story: 'חזית אטומה לרחוב, וחצר פתוחה לשמיים בלב הבית.' },
      { key: 'water', type: 'water', title: 'הכנסייה על המים', place: 'טומאמו, הוקאידו, יפן', year: 1988, dna: [70, 70, 60, 75], measured: false,
        file: 'Church on the Water Exterior1.jpg', wiki: 'Church_on_the_Water', story: 'הקיר הרביעי נעלם, והנוף נכנס במקומו.' },
    ],
  },
  {
    id: 'corbu', cls: 'house', measured: true, file: '', wiki: 'Villa_Savoye',
    also: "וילה שטיין, גארש, 1927; יחידת המגורים, מרסיי, 1952", kind: 'אדריכל', name: 'לה קורבוזיה', type: 'pilotis',
    typology: 'קופסה על עמודים',
    work: 'וילה סבואה, פואסי, 1931',
    dna: [55, 60, 70, 30], color: '#ecebe6',
    thesis: 'הבית מתנתק מהקרקע והחזית משתחררת.',
  },
  {
    id: 'mies', cls: 'public', file: 'The Barcelona Pavilion, Barcelona, 2010.jpg', wiki: 'Barcelona_Pavilion',
    also: "בית פרנסוורת', אילינוי, 1951; הגלריה הלאומית החדשה, ברלין, 1968", kind: 'אדריכל', name: 'מיס ון דר רוהה', type: 'pavilion',
    typology: 'ביתן: גג צף וקירות חופשיים',
    work: 'ביתן ברצלונה, 1929',
    dna: [20, 90, 60, 80], color: '#cdb891',
    thesis: 'כמעט בלי מסה: מישורים, חומר ומרחב זורם.',
  },
  {
    id: 'wright', cls: 'house', file: 'Fallingwater3.jpg', wiki: 'Fallingwater',
    also: "בית רובי, שיקגו, 1910; טאליאסין ווסט, אריזונה, 1937", kind: 'אדריכל', name: 'פרנק לויד רייט', type: 'terraces',
    typology: 'מרפסות שלוחות סביב ליבה',
    work: 'בית המפל, פנסילבניה, 1937',
    dna: [60, 55, 65, 85], color: '#c9b08a',
    thesis: 'ליבת אבן כבדה, ומגשים שנשלחים אל הנוף.',
  },
  {
    id: 'kahn', cls: 'public', file: 'National Assembly of Bangladesh (10).jpg', wiki: 'Jatiya_Sangsad_Bhaban',
    also: "מכון סאלק, לה הויה, 1965; מוזיאון קימבל, פורט וורת, 1972", kind: 'אדריכל', name: 'לואי קאהן', type: 'kahn',
    typology: 'חדרים מונומנטליים ופתחי ענק',
    work: 'בניין האספה הלאומית, דאקה, 1982',
    dna: [95, 35, 90, 80], color: '#b3aca0',
    thesis: 'גוש מונומנטלי שפתח גאומטרי אחד מאיר.',
  },
  {
    id: 'zumthor', cls: 'public', measured: true, file: '2005-08-06-Therme-Vals-Peter-Zumthor 08.jpg', wiki: '7132_Thermal_Baths',
    also: "קפלת ברודר קלאוס, מכרניך, 2007; מוזיאון קולומבה, קלן, 2007", kind: 'אדריכל', name: 'פיטר זומתור', type: 'strata',
    typology: 'מונוליט של שכבות וסדקים',
    work: 'המרחצאות התרמיים, ואלס, 1996',
    dna: [95, 20, 85, 100], color: '#8f8c86',
    thesis: 'אבן בשכבות, והאור נכנס רק בסדקים.',
  },
  {
    id: 'hadid', cls: 'public', file: '', wiki: 'Heydar_Aliyev_Center',
    also: "מוזיאון MAXXI, רומא, 2010; מרכז המים, לונדון, 2011", kind: 'אדריכלית', name: 'זאהה חדיד', type: 'twist',
    typology: 'מפלסים זורמים ומסתובבים',
    work: 'מרכז היידר אלייב, באקו, 2012',
    dna: [65, 45, 60, 20], color: '#f1f0ec',
    thesis: 'אין חזית ואין פינה: המסה בתנועה.',
  },
  {
    id: 'gehry', cls: 'public', file: 'Museo Guggenheim, Bilbao (31273245344).jpg', wiki: 'Guggenheim_Museum_Bilbao',
    also: "מוזיאון ויטרה לעיצוב, וייל אם ריין, 1989; אולם וולט דיסני, לוס אנג'לס, 2003", kind: 'אדריכל', name: 'פרנק גרי', type: 'shards',
    typology: 'גופים מוטים ומפורקים',
    work: 'מוזיאון גוגנהיים, בילבאו, 1997',
    dna: [30, 25, 75, 70], color: '#c4c8cc',
    thesis: 'הבניין מתפרק לשברים שתופסים אור.',
  },
  {
    id: 'sanaa', cls: 'public', measured: true, file: '', wiki: 'New_Museum',
    also: "מוזיאון המאה ה-21, קנזאווה, 2004; מרכז רולקס, לוזאן, 2010", kind: 'משרד', name: 'SANAA', type: 'stack',
    typology: 'קופסאות מוערמות בהסטה',
    work: 'המוזיאון החדש, ניו יורק, 2007',
    dna: [45, 50, 55, 10], color: '#f4f4f1',
    thesis: 'קלילות: קופסאות לבנות שכמעט אין להן חומר.',
  },
  {
    id: 'barragan', cls: 'house', file: 'Casa gilardi.jpg', wiki: '',
    also: "בית באראגן, מקסיקו סיטי, 1948; קואדרה סן כריסטובל, 1968", kind: 'אדריכל', name: 'לואיס באראגן', type: 'planes',
    typology: 'קירות צבע ומישורים',
    work: 'קאסה גילארדי, מקסיקו סיטי, 1976',
    dna: [50, 25, 85, 60], color: '#e2849a',
    thesis: 'קיר, צבע ואור: כמעט בלי חלונות.',
  },
  {
    id: 'brutalism', cls: 'public', file: '', wiki: 'Boston_City_Hall',
    also: "יחידת המגורים, מרסיי, 1952; מרכז ברביקן, לונדון, 1982",
    kind: 'סגנון', name: 'ברוטליזם', type: 'brut',
    typology: 'קומות בולטות ומגדלי שירות',
    work: 'בניין עיריית בוסטון, 1968',
    dna: [90, 40, 55, 95], color: '#9d9a94',
    thesis: 'בטון חשוף, מסה שגדלה כלפי מעלה.',
  },
  {
    id: 'telaviv', cls: 'house', file: '84 Rothschild Boulevard Engel House by David Shankbone.jpg', wiki: 'White_City,_Tel_Aviv',
    also: "בית ליבלינג, דב כרמי, 1936; כיכר דיזנגוף, ג'ניה אוורבוך, 1938", kind: 'סגנון', name: 'הסגנון הבינלאומי בתל אביב', type: 'tlv',
    typology: 'בית דירות על עמודים, מרפסות',
    work: 'בית אנגל, זאב רכטר, תל אביב, 1933',
    dna: [60, 45, 60, 25], color: '#f0eee8',
    thesis: 'קופסה לבנה על עמודים, ומרפסות שמצלות.',
  },
  {
    id: 'gothic', cls: 'public', measured: true, file: 'Notre Dame de Chartres.jpg', wiki: 'Chartres_Cathedral',
    also: "קתדרלת נוטרדאם, פריז; קתדרלת אמיין", kind: 'סגנון', name: 'גותיקה', type: 'nave',
    typology: 'קתדרלה: אולם, תומכות ומגדלים',
    work: 'קתדרלת שארטר, צרפת, המאה ה-13',
    dna: [40, 75, 95, 80], color: '#cfc5b0',
    thesis: 'הקיר נעלם, והאור הופך לבניין.',
  },
];

export const byId = (id) => LIBRARY.find((x) => x.id === id) || LIBRARY[0];

// המרחק בין שני גנומים, כאחוז דמיון.
export function similarity(a, b) {
  const d = Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0));
  return Math.round(100 * (1 - d / 200));
}

export function nearest(dna, exceptId) {
  let best = null;
  for (const it of LIBRARY) {
    if (it.id === exceptId) continue;
    const s = similarity(dna, it.dna);
    if (!best || s > best.s) best = { item: it, s };
  }
  return best;
}

// שני אוספים, שני קני מידה: משווים בניין לבניין רק בתוך אותה טיפולוגיה של גודל.
export const CLASSES = { house: { name: 'בתים ומבנים קטנים' }, public: { name: 'מבני ציבור' } };
// רשימה שטוחה: כל פרויקט הוא פריט, גם כשלאדריכל יש כמה פרויקטים.
export const ENTRIES = LIBRARY.flatMap((it) =>
  it.projects
    ? it.projects.map((p) => ({ ...it, ...p, cls: p.cls || it.cls, uid: it.id + ':' + p.key, label: p.title, sub: it.name }))
    : [{ ...it, uid: it.id, label: it.name, sub: it.work.split(',')[0] }],
);
// השוואות מוצעות. הטקסט הוא פרשנות, לא עובדה.
export const PAIRS = [
  { a: 'ando:light', b: 'kahn', story: 'שניהם בונים בבטון ומביימים אור. אנדו חותך חריץ בקיר; קאהן בונה לאור חדר משלו.' },
  { a: 'corbu', b: 'telaviv', story: 'אותה שפה, אקלים אחר: העמודים והחזית החופשית נשארים, והחלון מצטמצם מפני השמש.' },
  { a: 'mies', b: 'zumthor', story: 'שני קצוות של אותה שאלה: מיס מפרק את הקיר עד שנשאר גג צף; זומתור מעבה אותו עד שהבניין הוא סלע.' },
  { a: 'ando:light', b: 'ando:azuma', story: 'אותו אדריכל, שתי תשובות: בבית האור נכנס מהחצר, בכנסייה מהקיר. הבטון והסגירוּת לא משתנים.' },
];
