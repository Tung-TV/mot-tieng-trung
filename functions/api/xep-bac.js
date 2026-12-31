// POST /api/xep-bac { level, answers: { mã câu: lựa chọn } } — chấm bài test xếp bậc ở máy chủ rồi mới mở chặng.
// Đáp án nằm trong database (private_data, khoá "xep_bac"), file đề public/placement/*.json không còn đáp án.
import { json } from '../_lib/ai.js';
import { khoa, phien, sb } from '../_lib/sb.js';
export const SO_CAU = 5, DAT = 6;

/** Phải đủ 5 câu nghe + 5 câu đọc khác nhau của đúng cấp. keys = { mã câu: [phần, đáp án] } */
export function cham(keys, answers) {
  const ds = Object.entries(answers || {}).filter(([id]) => Object.prototype.hasOwnProperty.call(keys, id));
  const dem = (sk) => ds.filter(([id]) => keys[id][0] === sk).length;
  if (ds.length !== SO_CAU * 2 || dem('L') !== SO_CAU || dem('R') !== SO_CAU) return null;
  return ds.filter(([id, a]) => keys[id][1] === a).length;
}
export async function onRequestPost({ request, env }) {
  const auth = phien(request); if (!auth) return json({ error: 'Bạn cần đăng nhập.' }, 401);
  if (!khoa(env)) return json({ error: 'Bài test chưa được bật trên máy chủ.' }, 503);
  try {
    const { level, answers } = await request.json().catch(() => ({}));
    if (!Number.isInteger(level) || level < 1 || level > 6) return json({ error: 'Bậc không hợp lệ.' }, 400);
    const keys = await sb(env, 'placement_keys', auth, { p_level: level }), dung = cham(keys || {}, answers);
    if (dung === null) return json({ error: 'Bài làm chưa đủ câu, bạn làm lại nhé.' }, 400);
    if (dung >= DAT) await sb(env, 'placement_pass_sv', auth, { p_level: level });
    return json({ dung, dat: dung >= DAT });
  } catch (e) {
    console.log('xep-bac lỗi:', String((e && e.message) || e).slice(0, 300));
    return json({ error: e.status === 400 || e.status === 401 ? e.message : 'Chưa chấm được bài, bạn thử lại sau ít phút.' }, e.status || 500);
  }
}
