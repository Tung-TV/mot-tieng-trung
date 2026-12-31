// Gọi Supabase bằng phiên của chính người dùng + khoá bí mật dùng chung (AI_GRADE_SECRET, xem docs/migrations/005 và 008)
export async function sb(env, fn, auth, body) {
  const r = await fetch(env.SUPABASE_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: env.SUPABASE_ANON_KEY, authorization: auth, 'content-type': 'application/json' }, body: JSON.stringify({ ...body, p_secret: khoa(env) }) });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { j = t; }
  if (!r.ok) { const e = new Error((j && (j.message || j.msg)) || 'Supabase ' + r.status); e.status = r.status === 401 ? 401 : j && j.code === 'P0001' ? 400 : 503; throw e; }
  return j;
}
// khoá dán vào Cloudflare có thể dính dấu cách / chữ thừa → lấy đúng chuỗi 64 ký tự hex
export const khoa = (env) => { const raw = String(env.AI_GRADE_SECRET || ''); return (raw.match(/[0-9a-f]{64}/i) || [raw.trim()])[0]; };
export const phien = (request) => { const a = request.headers.get('authorization') || ''; return /^Bearer\s+\S+/.test(a) ? a : ''; };
