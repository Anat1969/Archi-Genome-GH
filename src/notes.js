// הפרשנות של המשתמשת להשוואה בין שני בניינים. נשמרת מיד בדפדפן, ובמאגר המשותף בענן כשהוא זמין. בלי התחברות.
const SB = 'https://ktqmwpbzcnzkhjskqisy.supabase.co', KEY = 'sb_publishable_IkreG7naPa1h-d4kGp1gpA_sLU4tg5q'; // מפתח ציבורי, מיועד לדפדפן
const HEAD = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
let rows = {}, cloud = null;
try { rows = JSON.parse(localStorage.getItem('ag-notes') || '{}'); } catch { rows = {}; }
const keep = () => localStorage.setItem('ag-notes', JSON.stringify(rows));
export const notesCloud = () => cloud;
export const pairKey = (a, b) => [a, b].sort().join('|'); // אותו מפתח לשני הסדרים
export const noteOf = (a, b) => (rows[pairKey(a, b)] || {}).note || '';
export const myPairs = () => Object.values(rows).filter((r) => r.note && r.note.trim()).sort((x, y) => (y.updated_at || '').localeCompare(x.updated_at || '')).map((r) => ({ ...r, uids: r.key.split('|') }));

async function push(r) {
  const res = await fetch(SB + '/rest/v1/rpc/agn_pair_note_save', { method: 'POST', headers: HEAD, body: JSON.stringify({ p_key: r.key, p_note: r.note }) });
  if (!res.ok) throw new Error(res.status);
}
// טעינה: מה שבענן גובר, אלא אם השורה בדפדפן חדשה יותר.
export async function loadNotes() {
  try {
    const res = await fetch(SB + '/rest/v1/agn_pair_notes?select=*', { headers: HEAD });
    if (!res.ok) throw new Error(res.status);
    const remote = Object.fromEntries((await res.json()).map((r) => [r.key, r]));
    cloud = true;
    for (const r of Object.values(rows)) if (!remote[r.key] || (r.updated_at || '') > remote[r.key].updated_at) { push(r).catch(() => (cloud = false)); remote[r.key] = r; }
    rows = remote;
    keep();
  } catch { cloud = false; }
  return cloud;
}
export async function saveNote(a, b, note) {
  const key = pairKey(a, b), r = { key, note: String(note).slice(0, 2000), updated_at: new Date().toISOString() };
  rows[key] = r;
  keep();
  try { await push(r); cloud = true; } catch { cloud = false; }
  return cloud;
}
