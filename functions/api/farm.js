// POST /api/farm { viec, ts } · Authorization: Bearer <phiên Supabase của Học viên>
// Máy chủ đọc nông trại + cấu hình, tự kiểm tra luật và tự tính xu, rồi lưu. Cần docs/migrations/008_may-chu-tinh.sql.
import { json } from '../_lib/ai.js';
import { khoa, phien, sb } from '../_lib/sb.js';
import { Loi, lamViec, nhin } from '../_lib/nong-trai.js';

const nhoNgau = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
export async function onRequestPost({ request, env }) {
  const auth = phien(request); if (!auth) return json({ error: 'Bạn cần đăng nhập.' }, 401);
  if (!khoa(env)) return json({ error: 'Nông trại chưa được bật trên máy chủ.' }, 503);
  try {
    const { viec, ts } = await request.json().catch(() => ({}));
    for (let lan = 0; lan < 3; lan++) {
      const m = await sb(env, 'farm_open', auth, {}), now = Date.now();
      const r = lamViec(m.data, m.config, String(viec), ts, { now, rnd: nhoNgau, soBai: m.so_bai, quaRong: Number(m.qua_rong) || 0 });
      if (r.doi && !(await sb(env, 'farm_commit', auth, { p_data: r.d, p_rev: m.rev }))) continue; // máy khác vừa lưu: đọc lại, làm lại
      return json({ ...nhin(r.d, m.config, now, m.so_bai, Number(m.qua_rong) || 0), kq: r.kq });
    }
    return json({ error: 'Nông trại đang bận, bạn thử lại nhé.' }, 409);
  } catch (e) {
    if (e instanceof Loi) return json({ error: e.message, luat: true }, 400);
    console.log('farm lỗi:', String((e && e.message) || e).slice(0, 300));
    return json({ error: e.status === 400 || e.status === 401 ? e.message : 'Nông trại đang trục trặc, bạn thử lại sau ít phút.' }, e.status || 500);
  }
}
