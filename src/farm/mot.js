// Chuyển động của mọt sách: vỗ cánh, nhấc chân, gật đầu, tung cước… bằng cách uốn ảnh từng cột trên canvas.
import { NHAY, TREN } from './dao.js';
const S = Math.sin, em = (p) => { const q = Math.max(0, Math.min(1, p)); return q * q * (3 - 2 * q); };
export const MW = 480; // bề ngang khung vẽ, mọi bậc như nhau; to nhỏ do thẻ ngoài
// bề ngang hình đứng của từng bậc trên khung vẽ, và bề ngang thật của tấm hình đó (mọi động tác nhân cùng tỉ lệ để đầu luôn to bằng nhau)
export const GOC = { 1: [200, 177], 2: [306, 265], 3: [308, 265], 4: [326, 279], 5: [326, 275], 6: [336, 282] };
export const TI_BAY = 1 / 1.32; // bảng dáng bay vẽ to hơn các động tác khác
export const VIEC_MOT = ['di', 'bay', 'an', 'ngu', 'vo', 'doc', 'hat', 'doi'];

/** Tên hình theo bậc và động tác. 'di', 'chay' = bay; 'tung' = nhảy; 'buoc' = đi bộ */
export function hinhMot(bac, act) {
  const g = 'm' + bac; if (act === 'di' || act === 'chay') return bac < 2 ? g : g + '-bay';
  if (act === 'tung' || act === 'buoc') return bac < 2 ? g : g + '-di';
  return VIEC_MOT.includes(act) ? g + '-' + act : g;
}

/** im = ảnh đã thu về đúng cỡ, w × ch = cỡ trên khung vẽ. Trả về chỗ hình đang đứng để vẽ thêm biểu tượng */
export function uonMot(c, tam, im, ten, w, ch, act, t, k, W, H, DAT) {
  const trung = /^m1/.test(ten), bay = /-bay/.test(ten), di = act === 'tung' || act === 'buoc';
  let len = 0, x0 = (W - w) / 2, nen = 0; // nen: bẹp nhẹ lúc chạm đất
  if (bay) len = 34 + S(t * 2.1) * 7;
  else if (act === 'tung' || (trung && act !== 'ngu')) {
    const nhip = act === 'tung' || act === 'di', p = (t * (nhip ? NHAY : 0.42)) % 1, tren = nhip ? TREN : 0.24, q = p / tren;
    if (q < 1) len = (trung ? (nhip ? 40 : 24) : 54) * 4 * q * (1 - q); else if (nhip) nen = 0.07 * S(((p - tren) / (1 - tren)) * Math.PI);
  }
  const dam = act === 'vo' ? em(S(t * 4.4) * 1.3) : 0; x0 += dam * 20 - (act === 'vo' ? 8 : 0);
  const tho = (act === 'ngu' ? 0.018 * S(t * 1.2) : 0.007 * S(t * 1.8)) - nen, y0 = DAT - ch - len, sw = im.width, sh = im.height;
  // đầu nằm bên phải: gật theo động tác
  const gat = act === 'an' ? 3.5 * S(t * 6.5) : act === 'hat' ? 6 * S(t * 3.4) : act === 'doc' ? 3 * S(t * 1.5) : act === 'ngu' ? 1.5 * S(t * 1.2) : act === 'doi' ? 3 * S(t * 0.9) : act === 'buoc' ? 2.5 * S(t * 9) : 3 * S(t * 1.6) + 1.2 * S(t * 2.7);
  const lac = act === 'hat' ? 7 * S(t * 1.7) : trung ? 5 * S(t * 1.1) : 2.5 * S(t * 0.95);
  // lượt 1: thở, nghiêng người theo từng hàng
  const f = ch / sh, bh = 2 / f; tam.setTransform(k, 0, 0, k, 0, 0); tam.clearRect(0, 0, W, H);
  if (bay) tam.drawImage(im, x0, y0, w, ch);
  else for (let y = 0; y < sh; y += bh) { const cao = Math.min(bh + Math.max(0.6, 1.3 / k) / f, sh - y); tam.drawImage(im, 0, y, sw, cao, x0 + lac * (1 - y / sh) ** 1.6, DAT - len - (ch - y * f) * (1 + tho), w, cao * f * (1 + tho)); }
  // lượt 2: từng cột. Khúc trên cùng là cánh, khúc dưới cùng là chân
  const buoc = Math.max(1, Math.round(1.5 * k)) / k, vo = S(t * 24), khop = y0 + ch * 0.56, hong = DAT - len - ch * 0.17;
  const manh = (x, y1, y2, d1, d2) => { if (y2 > y1) c.drawImage(tam.canvas, Math.round(x * k), y1 * k, Math.round(buoc * k), (y2 - y1) * k, x, d1, buoc, d2 - d1); };
  for (let b = Math.round(buoc * k), i = Math.max(0, Math.floor((x0 - 20) * k)), x = i / k; x < Math.min(W, x0 + w + 20); i += b, x = i / k) {
    const xn = (x - x0) / w, dau = em((xn - 0.42) / 0.3), dy = trung ? 0 : gat * dau;
    if (bay) { // cánh vỗ nhanh ở phía lưng, đầu yên
      const e = 1 - em((xn - 0.4) / 0.2), co = 1 + 0.17 * vo * e, y = dy + 1.5 * vo * (1 - e);
      const dinh = khop - khop * co; manh(x, 0, khop + 0.8, dinh + y, khop + 0.8 + y); manh(x, khop, H, khop + y, H + y + 2 * S(t * 5 + xn * 9));
    } else if (di && !trung) { // chân nhấc luân phiên
      const nhac = act === 'buoc' ? 0.34 * Math.max(0, S(t * 9 + xn * 14)) : len > 4 ? 0.22 : 0, cao = DAT - len + 4 - hong;
      manh(x, 0, hong + 0.8, dy * 0.6, hong + 0.8 + dy * 0.6); manh(x, hong, hong + cao, hong + dy * 0.6, hong + cao * (1 - nhac));
    } else c.drawImage(tam.canvas, i, 0, b, H * k, x, dy * (act === 'vui' || !act ? 1 : 0.9), buoc, H);
  }
  return { x0, y0, w, ch, len, dam, W, dau: x0 + w * (trung ? 0.55 : 0.72) };
}
