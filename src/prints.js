// מעקב הדפסות: מה הודפס ומי הבא בתור. נשמר מיד בדפדפן, ובמאגר המשותף בענן כשהוא זמין. בלי התחברות.
const SB = 'https://ktqmwpbzcnzkhjskqisy.supabase.co', KEY = 'sb_publishable_IkreG7naPa1h-d4kGp1gpA_sLU4tg5q'; // מפתח ציבורי, מיועד לדפדפן
const HEAD = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
export const STATUS = [['next', 'הבא בתור'], ['fix', 'צריך תיקון'], ['queue', 'בתור'], ['printed', 'הודפס']];
export const rank = (s) => STATUS.findIndex((x) => x[0] === s);
let rows = {}, cloud = null; // cloud: null עוד לא נבדק, true נשמר בענן, false רק בדפדפן
try { rows = JSON.parse(localStorage.getItem('ag-prints') || '{}'); } catch { rows = {}; }
const keep = () => localStorage.setItem('ag-prints', JSON.stringify(rows));
export const isCloud = () => cloud;
export const rowOf = (uid, ord = 1000) => rows[uid] || { uid, status: 'queue', ord, printed_on: null, note: '', model_hash: '' };

async function push(r) {
  const res = await fetch(SB + '/rest/v1/rpc/agn_print_save', { method: 'POST', headers: HEAD,
    body: JSON.stringify({ p_uid: r.uid, p_status: r.status, p_ord: r.ord, p_printed_on: r.printed_on || null, p_note: r.note || '', p_hash: r.model_hash || '' }) });
  if (!res.ok) throw new Error(res.status);
}
// טעינה: מה שבענן גובר, אלא אם השורה בדפדפן חדשה יותר; שורות שקיימות רק בדפדפן עולות לענן.
export async function loadPrints() {
  try {
    const res = await fetch(SB + '/rest/v1/agn_prints?select=*', { headers: HEAD });
    if (!res.ok) throw new Error(res.status);
    const remote = Object.fromEntries((await res.json()).map((r) => [r.uid, r]));
    cloud = true;
    for (const r of Object.values(rows)) if (!remote[r.uid] || (r.updated_at || '') > remote[r.uid].updated_at) { push(r).catch(() => (cloud = false)); remote[r.uid] = r; }
    rows = remote;
    keep();
  } catch { cloud = false; }
  return cloud;
}
export async function savePrint(uid, patch, ord) {
  const r = { ...rowOf(uid, ord), ...patch, uid, updated_at: new Date().toISOString() };
  rows[uid] = r;
  keep();
  try { await push(r); cloud = true; } catch { cloud = false; }
  return cloud;
}
// טביעת אצבע של הגאומטריה: משתנה כשהמודל מתוקן, וכך יודעים שהדפסה ישנה כבר לא עדכנית.
const memo = new Map();
export function hashOf(e) {
  if (!memo.has(e.uid)) { const a = e.geo.attributes.position.array; let s = 0; for (let i = 0; i < a.length; i += 7) s += Math.abs(a[i]); memo.set(e.uid, a.length + '-' + Math.round(s * 10)); }
  return memo.get(e.uid);
}
