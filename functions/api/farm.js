// POST /api/farm { viec, ts } · Authorization: Bearer <phiên Supabase của Học viên>
// Máy chủ đọc nông trại + cấu hình, tự kiểm tra luật và tự tính xu, rồi lưu. Cần docs/migrations/008_may-chu-tinh.sql.
import { json } from '../_lib/ai.js';
import { khoa, phien, sb } from '../_lib/sb.js';
import { Loi, lamViec, ngay, nhin } from '../_lib/nong-trai.js';
import { chonBai, dangHoc } from '../_lib/de-tap.js';

const nhoNgau = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
// Lấy từ vựng của bài đang học và vài bài trước, cùng kho câu tự soạn. Không lấy được thì trả null: nông trại vẫn chạy với câu hỏi chung.
async function layDe(env, auth, m, ts) {
  const b = m.data && m.data.buoi; if (!m.hoc || !ts || ts.ban !== 2 || (ts && ts.loai === 'tap' && b && b.de && b.d === ngay(Date.now()) && b.id === m.data.chinh)) return null; // buổi tập đang dở thì câu đã có sẵn
  try { const cho = dangHoc(m.hoc), r = await sb(env, 'farm_de', auth, { p_cap: cho.cap, p_bai: chonBai(cho, nhoNgau) }); return r && r.bai && r.bai.length ? { cho, kho: { bai: r.bai, soan: r.soan || [] } } : null; } catch (e) { console.log('farm đề lỗi:', String((e && e.message) || e).slice(0, 200)); return null; }
}
export async function onRequestPost({ request, env }) {
  const auth = phien(request); if (!auth) return json({ error: 'Bạn cần đăng nhập.' }, 401);
  if (!khoa(env)) return json({ error: 'Nông trại chưa được bật trên máy chủ.' }, 503);
  try {
    const { viec, ts } = await request.json().catch(() => ({}));
    for (let lan = 0; lan < 3; lan++) {
      const m = await sb(env, 'farm_open', auth, {}), now = Date.now();
      const r = lamViec(m.data, m.config, String(viec), ts, { now, rnd: nhoNgau, soBai: m.so_bai, quaRong: Number(m.qua_rong) || 0, de: viec === 'hoi' ? await layDe(env, auth, m, ts) : null });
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
