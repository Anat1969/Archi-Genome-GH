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
    id: 'ando', en: "Tadao Ando", titleEn: "Church of the Light", measured: true, file: 'Ibaraki Kasugaoka Church light cross.jpg', wiki: 'Church_of_the_Light',
    also: "בית אזומה, אוסקה, 1976; הכנסייה על המים, הוקאידו, 1988", kind: 'אדריכל', name: 'טדאו אנדו', type: 'ando',
    typology: 'קופסת בטון וחריץ אור',
    work: 'כנסיית האור, איברקי, 1989',
    dna: [90, 15, 95, 85], color: '#a9a8a4',
    thesis: 'מסה סגורה שהאור חותך.',
    // שלושה פרויקטים של אותו אדריכל: מה נשאר קבוע בגנום, ומה משתנה מבניין לבניין.
    projects: [
      { key: 'light', titleEn: "Church of the Light", type: 'ando', title: 'כנסיית האור', place: 'איברקי, אוסקה, יפן', year: 1989, dna: [90, 15, 95, 85], measured: true, source: 'שרטוטי העבודה של משרד טדאו אנדו',
        file: 'Ibaraki Kasugaoka Church light cross.jpg', wiki: 'Church_of_the_Light', story: 'קופסה אחת, וצלב של אור במקום חלון.' },
      { key: 'azuma', titleEn: "Azuma House", type: 'azuma', title: 'בית אזומה', place: 'סומיושי, אוסקה, יפן', year: 1976, dna: [95, 5, 70, 90], measured: true, source: 'שרטוטי העבודה של משרד טדאו אנדו',
        file: 'Azuma house.JPG', wiki: 'Row_House_in_Sumiyoshi', story: 'חזית אטומה לרחוב, וחצר פתוחה לשמיים בלב הבית.' },
      { key: 'water', titleEn: "Church on the Water", type: 'water', title: 'הכנסייה על המים', place: 'טומאמו, הוקאידו, יפן', year: 1988, dna: [70, 70, 60, 75], measured: true, source: 'שרטוטי העבודה של משרד טדאו אנדו',
        file: 'Church on the Water Exterior1.jpg', wiki: 'Church_on_the_Water', story: 'הקיר הרביעי נעלם, והנוף נכנס במקומו.' },
    ],
  },
  {
    id: 'corbu', en: "Le Corbusier", titleEn: "Villa Savoye", measured: false, file: '', wiki: 'Villa_Savoye',
    also: "וילה לה לאק, קורסו, 1923; הקבנון, רוקברין-קאפ-מרטן, 1951", kind: 'אדריכל', name: 'לה קורבוזיה', type: 'savoye',
    typology: 'קופסה על עמודים',
    work: 'וילה סבואה, פואסי, 1931',
    dna: [55, 60, 70, 30], color: '#ecebe6',
    thesis: 'הבית מתנתק מהקרקע והחזית משתחררת.',
    projects: [
      { key: 'lelac', titleEn: "Villa Le Lac", type: 'lelac', title: 'וילה לה לאק', place: 'קורסו, שווייץ', year: 1923, dna: [80, 55, 50, 35], measured: true, source: 'התוכניות המקוריות מ-1924, ארכיון קרן לה קורבוזיה',
        file: '', wiki: 'Villa_Le_Lac', story: 'בית של 4 על 16.5 מטר, שכולו חלון אחד אל האגם.' },
      { key: 'savoye', titleEn: "Villa Savoye", type: 'savoye', title: 'וילה סבואה', place: 'פואסי, צרפת', year: 1931, dna: [55, 60, 70, 30], measured: true, source: 'תוכניות, חתכים וחזית מקורית, בכיול לפי רשת העמודים',
        file: '', wiki: 'Villa_Savoye', story: 'הבית מתנתק מהקרקע, והטיול בו עולה ברמפה עד הגג.' },
      { key: 'cabanon', titleEn: "Le Cabanon", type: 'cabanon', title: 'הקבנון', place: 'רוקברין-קאפ-מרטן, צרפת', year: 1951, dna: [90, 20, 40, 90], measured: true, source: 'שרטוט משני, לא הגיליונות המקוריים',
        file: '', wiki: 'Cabanon_de_vacances', story: 'חדר אחד של 3.66 על 3.66 מטר: כל מה שאדם צריך, לפי מידות הגוף.' },
    ],
  },
  {
    id: 'mies', en: "Mies van der Rohe", titleEn: "Barcelona Pavilion", file: 'The Barcelona Pavilion, Barcelona, 2010.jpg', wiki: 'Barcelona_Pavilion',
    also: "בית פרנסוורת', אילינוי, 1951; הגלריה הלאומית החדשה, ברלין, 1968", kind: 'אדריכל', name: 'מיס ון דר רוהה', type: 'pavilion',
    typology: 'ביתן: גג צף וקירות חופשיים',
    work: 'ביתן ברצלונה, 1929',
    dna: [20, 90, 60, 80], color: '#cdb891',
    thesis: 'כמעט בלי מסה: מישורים, חומר ומרחב זורם.',
    projects: [
      { key: 'barcelona', titleEn: "Barcelona Pavilion", type: 'pavilion', title: 'ביתן ברצלונה', place: 'ברצלונה, ספרד', year: 1929, dna: [20, 90, 60, 80], measured: true,
        source: 'התוכנית המקורית של מיס, בכיול לפי רשת האריחים; הגבהים ממקורות משניים',
        file: 'The Barcelona Pavilion, Barcelona, 2010.jpg', wiki: 'Barcelona_Pavilion', story: 'שמונה עמודי צלב נושאים גג דק, וקירות חופשיים של שיש ואוניקס לא נושאים דבר.' },
      { key: 'farnsworth', titleEn: "Farnsworth House", type: 'farnsworth', title: "בית פרנסוורת'", place: 'פלאנו, אילינוי, ארצות הברית', year: 1951, dna: [15, 95, 70, 40], measured: true,
        source: 'שרטוטי מדידה, סקר הבניינים ההיסטוריים IL-1105, ספריית הקונגרס',
        file: '', wiki: 'Farnsworth_House', story: 'שני מישורים וגג, שמרחפים מעל האחו בין שמונה עמודים. חדר אחד של זכוכית.' },
    ],
  },
  {
    id: 'wright', en: "Frank Lloyd Wright", titleEn: "Fallingwater", file: 'Fallingwater3.jpg', wiki: 'Fallingwater',
    also: "בית רובי, שיקגו, 1910; מוזיאון גוגנהיים, ניו יורק, 1959", kind: 'אדריכל', name: 'פרנק לויד רייט', type: 'fallingwater',
    typology: 'מרפסות שלוחות סביב ליבה',
    work: 'בית המפל, פנסילבניה, 1937',
    dna: [60, 55, 65, 85], color: '#c9b08a',
    thesis: 'ליבת אבן כבדה, ומגשים שנשלחים אל הנוף.',
    projects: [
      { key: 'robie', titleEn: "Robie House", type: 'robie', title: 'בית רובי', place: 'שיקגו, ארצות הברית', year: 1910, dna: [55, 65, 45, 85], measured: true, source: 'שרטוטי מדידה, סקר הבניינים ההיסטוריים ILL-1005, ספריית הקונגרס',
        file: '', wiki: 'Robie_House', story: 'קווים אופקיים ארוכים, וגג שנשלח הרחק מעבר לקירות.' },
      { key: 'fallingwater', titleEn: "Fallingwater", type: 'fallingwater', title: 'בית המפל', place: 'מיל ראן, פנסילבניה, ארצות הברית', year: 1937, dna: [35, 60, 65, 85], measured: true, source: 'שרטוטי מדידה, סקר הבניינים ההיסטוריים PA-5346, ספריית הקונגרס',
        file: 'Fallingwater3.jpg', wiki: 'Fallingwater', story: 'ליבת אבן כבדה, ומרפסות שנשלחות מעל המפל.' },
      { key: 'guggenheim', titleEn: "Guggenheim Museum", type: 'guggenheim', title: 'מוזיאון גוגנהיים', place: 'ניו יורק, ארצות הברית', year: 1959, dna: [85, 25, 80, 25], measured: true, source: 'תוכנית הקרקע המקורית של רייט; הגבהים ממקורות משניים',
        file: '', wiki: 'Solomon_R._Guggenheim_Museum', story: 'רמפה אחת רצופה, שמתרחבת כלפי מעלה סביב חלל של אור.' },
    ],
  },
  {
    id: 'kahn', en: "Louis Kahn", titleEn: "National Assembly Building, Dhaka", measured: true, source: 'תוכנית הקומה הסופית של קאהן וחתך לאורך; הכיול לפי הגבהים הידועים', file: 'National Assembly of Bangladesh (10).jpg', wiki: 'Jatiya_Sangsad_Bhaban',
    also: "מכון סאלק, לה הויה, 1965; מוזיאון קימבל, פורט וורת, 1972", kind: 'אדריכל', name: 'לואי קאהן', type: 'kahn',
    typology: 'חדרים מונומנטליים ופתחי ענק',
    work: 'בניין האספה הלאומית, דאקה, 1982',
    dna: [95, 35, 90, 80], color: '#b3aca0',
    thesis: 'גוש מונומנטלי שפתח גאומטרי אחד מאיר.',
  },
  {
    id: 'zumthor', en: "Peter Zumthor", titleEn: "Therme Vals", measured: true, source: 'תוכנית מפלס הרחצה וחתך לאורך, ממשרד זומתור; הכיול לפי אורך החזית', file: '2005-08-06-Therme-Vals-Peter-Zumthor 08.jpg', wiki: '7132_Thermal_Baths',
    also: "קפלת ברודר קלאוס, מכרניך, 2007; מוזיאון קולומבה, קלן, 2007", kind: 'אדריכל', name: 'פיטר זומתור', type: 'strata',
    typology: 'מונוליט של שכבות וסדקים',
    work: 'המרחצאות התרמיים, ואלס, 1996',
    dna: [95, 20, 85, 100], color: '#8f8c86',
    thesis: 'אבן בשכבות, והאור נכנס רק בסדקים.',
  },
  {
    id: 'hadid', en: "Zaha Hadid", titleEn: "Heydar Aliyev Center", measured: true, source: 'חתך A-A, תוכנית האתר והחתך לאורך ממשרד זאהה חדיד, כולם עם סרגל קנה מידה', file: '', wiki: 'Heydar_Aliyev_Center',
    also: "מוזיאון MAXXI, רומא, 2010; מרכז המים, לונדון, 2011", kind: 'אדריכלית', name: 'זאהה חדיד', type: 'twist',
    typology: 'מפלסים זורמים ומסתובבים',
    work: 'מרכז היידר אלייב, באקו, 2012',
    dna: [65, 45, 60, 20], color: '#f1f0ec',
    thesis: 'אין חזית ואין פינה: המסה בתנועה.',
  },
  {
    id: 'gehry', en: "Frank Gehry", titleEn: "Guggenheim Museum Bilbao", measured: true, source: 'תוכנית הקומה של משרד גרי, בכיול לפי גלריית הסירה; הגבהים בהערכה לפי החתכים', file: 'Museo Guggenheim, Bilbao (31273245344).jpg', wiki: 'Guggenheim_Museum_Bilbao',
    also: "מוזיאון ויטרה לעיצוב, וייל אם ריין, 1989; אולם וולט דיסני, לוס אנג'לס, 2003", kind: 'אדריכל', name: 'פרנק גרי', type: 'shards',
    typology: 'גופים מוטים ומפורקים',
    work: 'מוזיאון גוגנהיים, בילבאו, 1997',
    dna: [30, 25, 75, 70], color: '#c4c8cc',
    thesis: 'הבניין מתפרק לשברים שתופסים אור.',
  },
  {
    id: 'sanaa', en: "SANAA", titleEn: "New Museum", measured: true, source: 'שני חתכים ותוכניות הקומות ממשרד SANAA; הכיול לפי הגובה', file: '', wiki: 'New_Museum',
    also: "מוזיאון המאה ה-21, קנזאווה, 2004; מרכז רולקס, לוזאן, 2010", kind: 'משרד', name: 'SANAA', type: 'stack',
    typology: 'קופסאות מוערמות בהסטה',
    work: 'המוזיאון החדש, ניו יורק, 2007',
    dna: [45, 50, 55, 10], color: '#f4f4f1',
    thesis: 'קלילות: קופסאות לבנות שכמעט אין להן חומר.',
  },
  {
    id: 'barragan', en: "Luis Barragán", titleEn: "Casa Gilardi", measured: true, source: 'שרטוטי העבודה המקוריים של באראגן: חזיתות, חתך ותוכניות', file: 'Casa gilardi.jpg', wiki: '',
    also: "בית באראגן, מקסיקו סיטי, 1948; קואדרה סן כריסטובל, 1968", kind: 'אדריכל', name: 'לואיס באראגן', type: 'planes',
    typology: 'קירות צבע ומישורים',
    work: 'קאסה גילארדי, מקסיקו סיטי, 1976',
    dna: [50, 25, 85, 60], color: '#e2849a',
    thesis: 'קיר, צבע ואור: כמעט בלי חלונות.',
  },
  {
    id: 'brutalism', en: "Brutalism", titleEn: "Boston City Hall", measured: true, source: 'חתך צפון-דרום עם סרגל קנה מידה, החזית המזרחית המקורית ותוכניות הקומות', file: '', wiki: 'Boston_City_Hall',
    also: "יחידת המגורים, מרסיי, 1952; מרכז ברביקן, לונדון, 1982",
    kind: 'סגנון', name: 'ברוטליזם', type: 'brut',
    typology: 'קומות בולטות ומגדלי שירות',
    work: 'בניין עיריית בוסטון, 1968',
    dna: [90, 40, 55, 95], color: '#9d9a94',
    thesis: 'בטון חשוף, מסה שגדלה כלפי מעלה.',
  },
  {
    id: 'telaviv', en: "International Style, Tel Aviv", titleEn: "Engel House", file: '84 Rothschild Boulevard Engel House by David Shankbone.jpg', wiki: 'White_City,_Tel_Aviv',
    also: "בית ליבלינג, דב כרמי, 1936; כיכר דיזנגוף, ג'ניה אוורבוך, 1938", kind: 'סגנון', name: 'הסגנון הבינלאומי בתל אביב', type: 'tlv',
    typology: 'בית דירות על עמודים, מרפסות',
    work: 'בית אנגל, זאב רכטר, תל אביב, 1933',
    dna: [60, 45, 60, 25], color: '#f0eee8',
    thesis: 'קופסה לבנה על עמודים, ומרפסות שמצלות.',
  },
  {
    id: 'gothic', en: "Gothic", titleEn: "Chartres Cathedral", measured: true, source: 'התוכנית של ויולה-לה-דוק, בכיול לפי האורך הידוע; הגבהים ממקורות משניים', file: 'Notre Dame de Chartres.jpg', wiki: 'Chartres_Cathedral',
    also: "קתדרלת נוטרדאם, פריז; קתדרלת אמיין", kind: 'סגנון', name: 'גותיקה', type: 'nave',
    typology: 'קתדרלה: אולם, תומכות ומגדלים',
    work: 'קתדרלת שארטר, צרפת, המאה ה-13',
    dna: [40, 75, 95, 80], color: '#cfc5b0',
    thesis: 'הקיר נעלם, והאור הופך לבניין.',
  },
  {
    id: 'greek', en: "Classical Greece", titleEn: "House of Many Colors", measured: true, source: "קומת הקרקע לפי תוכנית החפירה של ניקולס קייהיל, 1991, בכיול לפי סרגל של 5 מ'; הקומה השנייה, המדרגות והגגות הם שחזור משוער", file: '', wiki: 'Olynthus',
    also: "בית A vii 4, אולינתוס", kind: 'סגנון', name: 'יוון הקלאסית', type: 'olynthus',
    typology: 'בית חצר: אכסדרה, חדר משתה וחצר מרוצפת',
    work: 'בית הצבעים הרבים, אולינתוס, יוון, המאה הרביעית לפנה"ס',
    dna: [60, 20, 45, 60], color: '#dccdb0',
    thesis: 'הבית מפנה גב לרחוב, וכל החדרים פונים אל החצר.',
  },
  {
    id: 'roman', en: "Ancient Rome", titleEn: "House of the Tragic Poet", measured: true, source: "קומת הקרקע חולצה מתחריט התוכנית מהמאה ה-19, בכיול לפי חדר שמדד ויליאם גל ב-1832 ולפי מגרש של כ-30 על 20 מ'; הקומה השנייה, הגבהים והגגות הם שחזור משוער", file: '', wiki: 'House_of_the_Tragic_Poet',
    also: "בית הווטיים, פומפיי", kind: 'סגנון', name: 'רומא העתיקה', type: 'tragicpoet',
    typology: 'בית אטריום: כניסה, אטריום, טבלינום וגן על ציר אחד',
    work: 'בית המשורר הטרגי, פומפיי, איטליה, המאה הראשונה לספירה',
    dna: [60, 15, 70, 65], color: '#e3d5bd',
    thesis: 'ציר אחד מהרחוב עד הגן, והאור יורד מפתח בגג.',
  },
  {
    id: 'renaissance', en: "Italian Renaissance", titleEn: "Villa La Rotonda", measured: true, source: "לפי המידות שפלדיו כתב על הלוח בארבעת הספרים על האדריכלות, 1570, ברגל ויצ'נטינית; זו התוכנית האידיאלית שלו, ולא מדידה של הבניין שנבנה. עובי הקירות, חלוקת העמודים והמדרגות הפנימיות משוערים", file: '', wiki: 'Villa_La_Rotonda',
    also: "וילה פוסקרי, מירה", kind: 'סגנון', name: 'הרנסנס האיטלקי', type: 'rotonda',
    typology: 'וילה מרכזית: אולם עגול תחת כיפה, וארבע אכסדרות זהות',
    work: "וילה רוטונדה, ויצ'נזה, איטליה, אנדראה פלדיו, 1567",
    dna: [60, 35, 60, 40], color: '#e8dfcc',
    thesis: 'ארבע חזיתות זהות סביב אולם עגול אחד: הבית הוא מרכז הנוף.',
  },
  {
    id: 'gothichouse', en: "Gothic France", titleEn: "Merchant's House, Cordes", measured: true, source: "קומת הקרקע לפי התוכנית שבמילון של ויולה-לה-דוק, שנמדדה בידי אדריכל המחוז, בכיול לפי הסרגל שבה; הגבהים, החלונות שבקומות, הקשתות והגגות הם שחזור משוער", file: '', wiki: 'Cordes-sur-Ciel',
    also: "בית הצייד הגדול, קורד", kind: 'סגנון', name: 'הבית הגותי', type: 'cordes',
    typology: 'בית עיר: חנויות אל הרחוב, חצר, אולם בעורף ומגדל מדרגות',
    work: 'בית סוחר, קורד, צרפת, ראשית המאה ה-14',
    dna: [60, 40, 45, 75], color: '#dccfb6',
    thesis: 'החזית עובדת, החצר מחלקת, ומגדל המדרגות קושר את הקומות.',
  },
  {
    id: 'artscrafts', en: "Arts and Crafts", titleEn: "Red House", measured: true, source: "שתי הקומות לפי שרטוט החוזה של פיליפ וב מ-1859 שבמוזיאון ויקטוריה ואלברט, בכיול לפי הסרגל שבו; הגבהים לפי החתך שבאותה סדרה; החלונות והגגות פושטו", file: '', wiki: 'Red_House,_Bexleyheath',
    also: "סטנדן, סאסקס", kind: 'סגנון', name: 'ארטס אנד קרפטס', type: 'redhouse',
    typology: 'בית כפרי בצורת ר, שצומח מהחדרים ולא מהחזית',
    work: "הבית האדום, בקסליהית', אנגליה, 1859",
    dna: [55, 35, 45, 90], color: '#b8654a',
    thesis: 'התוכנית קובעת את החזית: כל חדר מקבל את החלון שהוא צריך, והלבנה נשארת גלויה.',
  },
  {
    id: 'japanese', en: "Traditional Japan", titleEn: "Dwelling House, Tokyo", measured: true, source: "קומת הקרקע לפי התוכנית שבספרו של אדוארד מורס מ-1886, שהועתקה משרטוט הבנאי, בכיול לפי מודול המחצלת; הקומה השנייה והמרפסת לפי שני איורי הבית שבספר; הגבהים, הגגות והגן הם שחזור משוער", file: '', wiki: '', img: 'ref/morse-fig37.jpg', imgBy: 'Edward S. Morse, 1886', imgPage: 'https://www.gutenberg.org/ebooks/52868',
    also: "וילת קצורה, קיוטו", kind: 'סגנון', name: 'הבית היפני', type: 'tokyohouse',
    typology: 'בית עץ על מודול המחצלת, שנפתח אל הגן במחיצות הזזה',
    work: "בית מגורים, טוקיו, יפן, תועד בשנים 1877 עד 1883",
    dna: [30, 90, 35, 55], color: '#6b7177',
    thesis: 'אין קיר ואין חדר קבוע: מודול אחד, מחיצות שזזות, וגג עמוק שמחליט כמה אור נכנס.',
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

// רשימה שטוחה: כל פרויקט הוא פריט, גם כשלאדריכל יש כמה פרויקטים.
export const ENTRIES = LIBRARY.flatMap((it) =>
  it.projects
    ? it.projects.map((p) => ({ ...it, ...p, uid: it.id + ':' + p.key, label: p.title, sub: it.name }))
    : [(() => { const w = it.work.split(', '); return { ...it, uid: it.id, label: w[0], sub: it.name, place: w.slice(1, -1).join(', '), year: w[w.length - 1] }; })()],
);
// השוואות מוצעות, מתויקות לפי סוג התובנה. הטקסט הוא פרשנות, לא עובדה.
// kind: אבולוציה = התפתחות בזמן; סתירה = שתי תשובות הפוכות לאותה שאלה; הקשר = אותה תשובה במרחק של זמן או מקום; וריאציה = אותה יד בתנאים אחרים.
export const KINDS = [
  { key: 'evo', name: 'אבולוציה', color: '#2a6f97', def: 'אותה שאלה לאורך הזמן: מה נשמר מדור לדור, ומה נשבר.' },
  { key: 'clash', name: 'סתירה', color: '#b23a48', def: 'שתי תשובות הפוכות לאותה שאלה, ושתיהן עקביות.' },
  { key: 'link', name: 'הקשר', color: '#4f772d', def: 'אותה תשובה אצל שניים שלא נפגשו: במרחק של מאות שנים או של יבשת.' },
  { key: 'vary', name: 'וריאציה', color: '#8a6d1d', def: 'אותה יד או אותה שפה בתנאים אחרים: מה קבוע בגנום, ומה נענה לנסיבות.' },
];
export const PAIRS = [
  { kind: 'evo', q: 'איך בית מפנה גב לרחוב', a: 'greek', b: 'roman', story: 'שני בתים שמפנים גב לרחוב. היווני מתארגן סביב חצר אחת פתוחה; הרומי מותח ציר טקסי מהדלת עד הגן, ופותח בדרך שני פתחים לשמיים: אחד בגג ואחד בגן.' },
  { kind: 'evo', q: 'מה קורה לבית העיר כשהמגרש מצטמצם', a: 'roman', b: 'gothichouse', story: 'שני בתי עיר עם חנויות אל הרחוב וחצר מאחוריהן. הרומי נפרש בקומה אחת לאורך ציר; הגותי נערם לשלוש קומות, ומגדל המדרגות מחליף את הציר.' },
  { kind: 'evo', q: 'מי קובע את הצורה: המגרש או הרעיון', a: 'gothichouse', b: 'renaissance', story: 'הבית הגותי צומח מהמגרש: אלכסונים, חומה ישנה ושכנים משני הצדדים. הרוטונדה עומדת לבדה, וכופה על הגבעה צורה מושלמת אחת.' },
  { kind: 'evo', q: 'איך וילה משקיפה אל הנוף', a: 'renaissance', b: 'corbu:savoye', story: 'שתי וילות על גבעה שמרימות את קומת המגורים מעל הקרקע ומשקיפות אל הנוף. פלדיו מעמיד סימטריה מלאה סביב מרכז אחד; לה קורבוזיה מפרק אותה לטיול אדריכלי.' },
  { kind: 'evo', q: 'מה נשאר מהביתן כשהקיר נעלם', a: 'renaissance', b: 'mies:farnsworth', story: 'שני ביתנים שעומדים לבדם בנוף ופונים אליו מכל צד. פלדיו בונה את המבט ממסה, מאכסדרות ומכיפה; מיס משאיר רק רצפה, גג וזכוכית.' },
  { kind: 'evo', q: 'מה חוזר מהגותיקה אחרי שלוש מאות שנה', a: 'gothichouse', b: 'artscrafts', story: 'וב ומוריס חוזרים אל הבית הגותי: תוכנית שצומחת מהצרכים, מגדל מדרגות וקשת מחודדת. אבל הבית כבר לא נלחץ בין שכנים; הוא עומד לבדו בבוסתן, ומקיף חצר עם באר.' },
  { kind: 'evo', q: 'מהבית שצומח מהחדרים אל הבית שנפרש', a: 'artscrafts', b: 'wright:robie', story: 'שני בתים שמוותרים על החזית הסימטרית ונבנים מבפנים החוצה, בלבנה גלויה. וב עורם גגות תלולים סביב חצר; רייט משטח את הגג ומותח את הבית לאורך הקרקע.' },
  { kind: 'evo', q: 'מה המודרניזם מצא בבית היפני', a: 'japanese', b: 'mies:farnsworth', story: 'שני בתים על רצפה מוגבהת, עם שלד של עמודים ובלי קיר נושא. היפני מחלק את החלל במחיצות שזזות ומצל עליו בגג עמוק; מיס מוותר גם על המחיצות, ומחליף את הנייר בזכוכית.' },
  { kind: 'evo', q: 'מאיפה הגג הנמוך והקו האופקי', a: 'japanese', b: 'wright:robie', story: 'כרכוב עמוק, קו אופקי נמוך, וחדרים שזורמים זה אל זה. רייט הכיר את האדריכלות היפנית, ואת מידת ההשפעה חוקרים מפרשים אחרת ממנו; המודלים מראים את הדמיון, ולא מכריעים בשאלה.' },
  { kind: 'clash', q: 'קיר: לפרק או לעבות', a: 'mies:farnsworth', b: 'zumthor', story: 'שני קצוות של אותה שאלה: מיס מפרק את הקיר עד שנשאר גג צף; זומתור מעבה אותו עד שהבניין הוא סלע.' },
  { kind: 'clash', q: 'בית צר: לפתוח החוצה או פנימה', a: 'ando:azuma', b: 'corbu:lelac', story: 'שני בתים צרים וארוכים. קורבוזיה פותח את כל החזית אל הנוף; אנדו סוגר אותה ופותח את האמצע לשמיים.' },
  { kind: 'clash', q: 'מה עושים עם הקרקע', a: 'wright:fallingwater', b: 'corbu:savoye', story: 'שתי וילות מאותו עשור, שתי תשובות לקרקע: קורבוזיה מרים את הבית מעליה על עמודים; רייט נועץ אותו בסלע ושולח אותו מעל המים.' },
  { kind: 'clash', q: 'הנוף: להתערבב בו או להביט בו', a: 'mies:farnsworth', b: 'wright:fallingwater', story: 'שני בתי סוף שבוע אמריקאיים ליד מים. רייט נועץ את הבית בסלע ומערבב אותו בנוף; מיס מרים אותו מעל האחו ומשאיר את הנוף מאחורי זכוכית.' },
  { kind: 'clash', q: 'לאן הבית מסתכל', a: 'greek', b: 'corbu:savoye', story: 'שני קצוות של הבית: היווני מפנה גב לעיר ומסתכל פנימה אל החצר; סבואה מתרוממת ומסתכלת החוצה אל הנוף מכל ארבעת הצדדים.' },
  { kind: 'clash', q: 'מי קודם: הסימטריה או הצורך', a: 'renaissance', b: 'artscrafts', story: 'הרוטונדה מתחילה מצורה מושלמת ומכניסה לתוכה את החיים. הבית האדום מתחיל מהחדרים, והצורה היא מה שנשאר: אין בו שתי חזיתות זהות.' },
  { kind: 'clash', q: 'במה סוגרים בית: בלבנה או בנייר', a: 'artscrafts', b: 'japanese', story: 'שני בתים מאותן שנים, ששניהם מציגים את החומר כמות שהוא. הבית האדום בנוי מקירות לבנה עבים שבהם נחתכים חלונות; הבית היפני הוא שלד עץ, והקיר שלו הוא מחיצה שמסירים ביום.' },
  { kind: 'clash', q: 'החוץ: חצר בפנים או גן מסביב', a: 'roman', b: 'japanese', story: 'הבית הרומי אטום אל הרחוב, והחוץ שלו הוא חצר שבלב הבית. הבית היפני מוקף גדר, ובתוכה הוא נפתח לכל אורכו אל הגן, דרך מרפסת מקורה.' },
  { kind: 'link', q: 'בטון ואור', a: 'ando:light', b: 'kahn', story: 'שניהם בונים בבטון ומביימים אור. אנדו חותך חריץ בקיר; קאהן בונה לאור חדר משלו.' },
  { kind: 'link', q: 'מרכז פתוח לשמיים', a: 'roman', b: 'renaissance', story: 'שני בתים שהמרכז שלהם פתוח לשמיים. הרומי מסתגר מהרחוב ומאיר את עצמו מבפנים; הרוטונדה נפתחת לארבעה כיוונים, והכיפה הופכת את המרכז לאולם.' },
  { kind: 'link', q: 'קיר אטום וחצר', a: 'greek', b: 'ando:azuma', story: 'אלפיים ושלוש מאות שנה מפרידות, והתשובה זהה: קיר אטום אל הרחוב, וחצר פתוחה לשמיים שממנה הבית מקבל אור.' },
  { kind: 'link', q: 'בית בין שני שכנים', a: 'gothichouse', b: 'ando:azuma', story: 'שני בתים שנלחצים בין קירות השכנים, ומקבלים את האור מחצר פנימית. הגותי ממלא את המגרש בשלוש קומות ובמגדל מדרגות; אנדו משאיר שליש ממנו ריק.' },
  { kind: 'vary', q: 'אותה שפה, אקלים אחר', a: 'corbu:savoye', b: 'telaviv', story: 'אותה שפה, אקלים אחר: העמודים והחזית החופשית נשארים, והחלון מצטמצם מפני השמש.' },
  { kind: 'vary', q: 'אותו אדריכל, שלושים שנה', a: 'corbu:lelac', b: 'corbu:cabanon', story: 'אותו אדריכל, שלושים שנה: שני בתים זעירים. הראשון נפתח בחלון סרט, השני מצטמצם לחדר אחד של עץ.' },
  { kind: 'vary', q: 'אותו אדריכל, בית ומקדש', a: 'ando:light', b: 'ando:azuma', story: 'אותו אדריכל, שתי תשובות: בבית האור נכנס מהחצר, בכנסייה מהקיר. הבטון והסגירוּת לא משתנים.' },
];
