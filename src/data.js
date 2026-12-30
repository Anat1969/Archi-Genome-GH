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
export const LIBRARY = [
  {
    id: 'ando', kind: 'אדריכל', name: 'טדאו אנדו', type: 'ando',
    typology: 'קופסת בטון וחריץ אור',
    work: 'כנסיית האור, איברקי, 1989',
    dna: [90, 15, 95, 85], color: '#a9a8a4',
    thesis: 'מסה סגורה שהאור חותך.',
  },
  {
    id: 'corbu', kind: 'אדריכל', name: 'לה קורבוזיה', type: 'pilotis',
    typology: 'קופסה על עמודים',
    work: 'וילה סבואה, פואסי, 1931',
    dna: [55, 60, 70, 30], color: '#ecebe6',
    thesis: 'הבית מתנתק מהקרקע והחזית משתחררת.',
  },
  {
    id: 'mies', kind: 'אדריכל', name: 'מיס ון דר רוהה', type: 'pavilion',
    typology: 'ביתן: גג צף וקירות חופשיים',
    work: 'ביתן ברצלונה, 1929',
    dna: [20, 90, 60, 80], color: '#cdb891',
    thesis: 'כמעט בלי מסה: מישורים, חומר ומרחב זורם.',
  },
  {
    id: 'wright', kind: 'אדריכל', name: 'פרנק לויד רייט', type: 'terraces',
    typology: 'מרפסות שלוחות סביב ליבה',
    work: 'בית המפל, פנסילבניה, 1937',
    dna: [60, 55, 65, 85], color: '#c9b08a',
    thesis: 'ליבת אבן כבדה, ומגשים שנשלחים אל הנוף.',
  },
  {
    id: 'kahn', kind: 'אדריכל', name: 'לואי קאהן', type: 'kahn',
    typology: 'חדרים מונומנטליים ופתחי ענק',
    work: 'בניין האספה הלאומית, דאקה, 1982',
    dna: [95, 35, 90, 80], color: '#b3aca0',
    thesis: 'גוש מונומנטלי שפתח גאומטרי אחד מאיר.',
  },
  {
    id: 'zumthor', kind: 'אדריכל', name: 'פיטר זומתור', type: 'strata',
    typology: 'מונוליט של שכבות וסדקים',
    work: 'המרחצאות התרמיים, ואלס, 1996',
    dna: [95, 20, 85, 100], color: '#8f8c86',
    thesis: 'אבן בשכבות, והאור נכנס רק בסדקים.',
  },
  {
    id: 'hadid', kind: 'אדריכלית', name: 'זאהה חדיד', type: 'twist',
    typology: 'מפלסים זורמים ומסתובבים',
    work: 'מרכז היידר אלייב, באקו, 2012',
    dna: [65, 45, 60, 20], color: '#f1f0ec',
    thesis: 'אין חזית ואין פינה: המסה בתנועה.',
  },
  {
    id: 'gehry', kind: 'אדריכל', name: 'פרנק גרי', type: 'shards',
    typology: 'גופים מוטים ומפורקים',
    work: 'מוזיאון גוגנהיים, בילבאו, 1997',
    dna: [30, 25, 75, 70], color: '#c4c8cc',
    thesis: 'הבניין מתפרק לשברים שתופסים אור.',
  },
  {
    id: 'sanaa', kind: 'משרד', name: 'SANAA', type: 'stack',
    typology: 'קופסאות מוערמות בהסטה',
    work: 'המוזיאון החדש, ניו יורק, 2007',
    dna: [45, 50, 55, 10], color: '#f4f4f1',
    thesis: 'קלילות: קופסאות לבנות שכמעט אין להן חומר.',
  },
  {
    id: 'barragan', kind: 'אדריכל', name: 'לואיס באראגן', type: 'planes',
    typology: 'קירות צבע ומישורים',
    work: 'קאסה גילארדי, מקסיקו סיטי, 1976',
    dna: [50, 25, 85, 60], color: '#e2849a',
    thesis: 'קיר, צבע ואור: כמעט בלי חלונות.',
  },
  {
    id: 'brutalism', kind: 'סגנון', name: 'ברוטליזם', type: 'brut',
    typology: 'קומות בולטות ומגדלי שירות',
    work: 'מרכז ברביקן, לונדון, 1982',
    dna: [90, 40, 55, 95], color: '#9d9a94',
    thesis: 'בטון חשוף, מסה שגדלה כלפי מעלה.',
  },
  {
    id: 'telaviv', kind: 'סגנון', name: 'הסגנון הבינלאומי בתל אביב', type: 'tlv',
    typology: 'בית דירות על עמודים, מרפסות',
    work: 'בית אנגל, זאב רכטר, תל אביב, 1933',
    dna: [60, 45, 60, 25], color: '#f0eee8',
    thesis: 'קופסה לבנה על עמודים, ומרפסות שמצלות.',
  },
  {
    id: 'gothic', kind: 'סגנון', name: 'גותיקה', type: 'nave',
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
