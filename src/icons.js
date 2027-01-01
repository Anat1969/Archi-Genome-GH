// סימנים מצוירים בקו אחד. כל סימן מופיע גם במקרא, עם המילה שלו.
const I = (d) => `<svg class="ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
export const ICON = {
  printed: I('M4 12l5 5L20 6'),
  next: I('M7 4l12 8-12 8z'),
  fix: I('M12 3l10 18H2zM12 10v5M12 18v.5'),
  queue: I('M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2'),
  down: I('M12 3v12M6 10l6 6 6-6M4 21h16'),
  eye: I('M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z'),
  evo: I('M3 18l6-6 4 4 8-10M15 6h6v6'),
  clash: I('M3 8h12l-4-4M21 16H9l4 4'),
  link: I('M9 12h6M10 7H7a5 5 0 000 10h3M14 7h3a5 5 0 010 10h-3'),
  vary: I('M5 3v18M5 12h5a5 5 0 005-5V4M10 12a5 5 0 015 5v3'),
  table: I('M3 5h18v14H3zM3 10h18M9 5v14'),
  doc: I('M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7'),
  house: I('M3 11l9-7 9 7M5 10v10h14V10'),
  cloud: I('M7 18a4 4 0 010-8 6 6 0 0111-2 4.5 4.5 0 01-1 10z'),
};
// צבע לכל משפחת קנה מידה, ולכל מצב ברמזור
export const FAM_COLOR = { 210: '#a4572f', 275: '#2f7d8c', 600: '#5b5ea6', 1100: '#3b3b3b' };
export const LIGHT = { printed: '#2e8b57', next: '#e0a100', fix: '#c0392b', queue: '#a3a3a0' };
