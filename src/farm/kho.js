// Bản nông trại đang xem, dùng chung cho trang Nông trại và thú cưng dẫn đường. Chỉ để hiển thị: sửa ở đây không đổi được gì trên máy chủ.
import { useCallback, useEffect, useState } from 'react';

let uid = null, xem = null, loi = '', cho = Promise.resolve(), cuoi = 0;
const nghe = new Set(), bao = () => nghe.forEach((f) => f());
const KHOA = 'mot_nt_xem'; // nhớ lần xem gần nhất để thú cưng hiện ngay khi mở web

/** Gửi một việc lên máy chủ, từng việc một theo thứ tự. Trả về kết quả của việc đó, lỗi thì ném ra */
export function goi(store, user, viec, ts) {
  const id = user.id;
  const chay = async () => {
    if (id !== uid) throw new Error('Đã đổi tài khoản.');
    try {
      const r = await store.nongTrai(viec, ts || {});
      if (id === uid) { xem = { ...r.s, bang: r.bang, luc: Date.now() }; loi = ''; cuoi = Date.now(); try { localStorage.setItem(KHOA, JSON.stringify({ id, xem })); } catch { /* */ } bao(); }
      return r.kq;
    } catch (e) { if (id === uid && !e.luat) { loi = e instanceof TypeError ? 'Mất mạng rồi, có mạng lại thì chơi tiếp nhé.' : e.message || 'Chưa mở được nông trại.'; bao(); } throw e; }
  };
  const p = cho.then(chay, chay); cho = p.catch(() => {}); return p;
}

export function useKho(store, user) {
  const [, ve] = useState(0), id = user ? user.id : null;
  if (id !== uid) { uid = id; xem = null; loi = ''; cuoi = 0; try { const n = JSON.parse(localStorage.getItem(KHOA) || 'null'); if (id && n && n.id === id && n.xem && n.xem.bang) xem = n.xem; } catch { /* */ } }
  useEffect(() => {
    if (!id) return undefined;
    const on = () => ve((x) => x + 1); nghe.add(on);
    const mo = (lau) => { if (!document.hidden && Date.now() - cuoi > lau) { cuoi = Date.now(); goi(store, { id }, 'mo').catch(() => {}); } };
    const quay = () => mo(20000); mo(3000);
    addEventListener('focus', quay); addEventListener('online', quay); document.addEventListener('visibilitychange', quay);
    return () => { nghe.delete(on); removeEventListener('focus', quay); removeEventListener('online', quay); document.removeEventListener('visibilitychange', quay); };
  }, [store, id]);
  const lam = useCallback((viec, ts) => goi(store, { id }, viec, ts), [store, id]);
  return { s: id ? xem : null, loi, lam };
}
