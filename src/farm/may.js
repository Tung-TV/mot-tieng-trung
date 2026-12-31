// Lưu nông trại theo tài khoản. Trình duyệt vẫn giữ một bản để chơi được khi mất mạng; có mạng thì tự gửi lên.
// rev = số lần lưu trên máy chủ mà máy này đang dựa vào. Máy khác đã lưu trước thì máy chủ không cho ghi đè:
// giữ bản đi xa hơn, bằng nhau thì theo máy chủ; bản bị thay được cất lại ở khoá …_cu.
import { useEffect, useState } from 'react';
import { docTho, dau, datDau, viet } from './save.js';

const tt = {}; // uid → 'dang' | 'xong' | 'loi' | 'chua' (máy chủ chưa có chỗ lưu nông trại)
const bao = (uid, v) => { if (tt[uid] !== v) { tt[uid] = v; dispatchEvent(new CustomEvent('mot-nt-may')); } };
const cong = (s) => (s.thu || []).reduce((a, p) => a + 50 + (+p.diem || 0), 0) + Object.values(s.chin || {}).reduce((a, n) => a + 5 * (+n || 0), 0) + 20 * (s.tap_truyen || 0);

/** Một lượt đồng bộ. con() = false khi đã đổi tài khoản */
export async function dongBoMay(store, uid, con = () => true, giu = false) {
  for (let lan = 0; lan < 4 && con(); lan++) {
    const m = dau(uid), o = docTho(uid), ban = o && (m.ban || !m.rev);
    if (!ban) {
      const r = await store.taiNongTrai(uid);
      if (!con()) return;
      if (dau(uid).ban) continue; // vừa chơi thêm trong lúc tải
      if (r && (r.rev !== m.rev || !o)) { viet(uid, r.data); datDau(uid, { rev: r.rev, ban: 0 }); }
      return;
    }
    const r = await store.luuNongTrai(uid, o, m.rev || 0, giu);
    if (!con()) return;
    const n = dau(uid);
    if ((n.rev || 0) !== (m.rev || 0)) continue; // thẻ khác cùng trình duyệt vừa lưu xong
    if (r.ok) { datDau(uid, { rev: r.rev, ban: n.ban === m.ban ? 0 : n.ban }); if (n.ban === m.ban) return; continue; }
    const nay = docTho(uid);
    if (!r.data) { datDau(uid, { rev: 0, ban: n.ban || 1 }); continue; } // máy chủ không còn bản nào
    if (cong(nay) > cong(r.data)) { viet(uid + '_cu', r.data); datDau(uid, { rev: r.rev, ban: n.ban || 1 }); continue; }
    viet(uid + '_cu', nay); viet(uid, r.data); datDau(uid, { rev: r.rev, ban: 0 }); return;
  }
}

/** Gắn một lần cho cả web (ở PetGuide, có mặt trên mọi trang của Học viên) */
export function useMay(store, user) {
  const uid = user && user.id, co = !!(uid && store && store.taiNongTrai);
  useEffect(() => {
    if (!co) return undefined;
    let song = true, hen = 0, dangChay = null, lai = false, cuoi = 0;
    const chay = (giu) => {
      clearTimeout(hen);
      if (dangChay) { lai = true; return; }
      cuoi = Date.now();
      dangChay = dongBoMay(store, uid, () => song, giu).then(() => song && bao(uid, 'xong'), (e) => {
        if (!song) return;
        if (/my_farm|save_farm/.test(e.message || '')) { bao(uid, 'chua'); song = false; return; }
        bao(uid, 'loi'); hen = setTimeout(chay, 30000);
      }).finally(() => { dangChay = null; if (lai && song) { lai = false; hen = setTimeout(chay, 300); } });
    };
    const ghi = (e) => { if (e.detail === uid && song) { clearTimeout(hen); hen = setTimeout(chay, 1500); } };
    const hien = () => { if (!song) return; if (document.hidden) { if (dau(uid).ban) chay(true); } else if (Date.now() - cuoi > 15000) chay(); };
    const mang = () => song && chay();
    if (!tt[uid]) tt[uid] = 'dang';
    chay();
    addEventListener('mot-nt-ghi', ghi); addEventListener('online', mang); addEventListener('focus', hien); document.addEventListener('visibilitychange', hien);
    return () => { song = false; clearTimeout(hen); removeEventListener('mot-nt-ghi', ghi); removeEventListener('online', mang); removeEventListener('focus', hien); document.removeEventListener('visibilitychange', hien); };
  }, [store, uid, co]);
}

/** Trạng thái lưu để hiện ở nông trại. cho = máy này chưa có gì và đang chờ bản trên tài khoản (tối đa 6 giây) */
export function useTrangThaiMay(store, user) {
  const uid = user && user.id, co = !!(uid && store && store.taiNongTrai), [, ve] = useState(0), [het, setHet] = useState(false);
  useEffect(() => { const on = () => ve((x) => x + 1); addEventListener('mot-nt-may', on); on(); const t = setTimeout(() => setHet(true), 6000); return () => { removeEventListener('mot-nt-may', on); clearTimeout(t); }; }, []);
  const v = co ? tt[uid] || 'dang' : 'chua';
  return { tt: v, cho: v === 'dang' && !het && !docTho(uid) };
}
