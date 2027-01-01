// Chuyển động của thỏ: nhảy từng bước (chụm chân rồi vươn người), thở, nghiêng tai, gật đầu. Hình trong src/farm/tho, vẽ trên cùng khung với mọt.
import { NHAY, TREN } from './dao.js';
const S = Math.sin, em = (p) => { const q = Math.max(0, Math.min(1, p)); return q * q * (3 - 2 * q); };
export const TI_THO = { 1: 0.93, 2: 0.98, 3: 1, 4: 1.02, 5: 1.04, 6: 1.06 }; // mọi động tác của một bậc nhân cùng tỉ lệ để đầu luôn to bằng nhau
export const CO_THO = 0.78; // thỏ nhỏ hơn rồng và mọt cùng bậc, cả ngoài vườn lẫn trên web
export const VIEC_THO = ['bay', 'thu', 'an', 'ngu', 'vo', 'doc', 'hat', 'doi']; // bay = vươn người trên không, thu = chụm chân trên đất
/** Một bước nhảy gồm hai hình, đổi theo đúng nhịp di chuyển của dao.js và luon.js */
export const buocNhay = (b, ao = '') => Object.assign([[`t${b}-bay${ao}`, 0], [`t${b}-thu${ao}`, TREN / NHAY]], { vong: 1 / NHAY });

/** Tên hình theo bậc và động tác. 'vot' = nhảy vọt một phát dài (thẻ ngoài tự bay theo đường cong) */
export function hinhTho(bac, act) {
  const g = 't' + bac; if (bac < 2) return VIEC_THO.includes(act) && act !== 'bay' && act !== 'thu' ? g + '-' + act : g;
  if (act === 'vot') return g + '-bay'; if (act === 'tung' || act === 'di' || act === 'chay' || act === 'buoc') return g + '-nhay';
  return VIEC_THO.includes(act) ? g + '-' + act : g;
}

/** im = ảnh đã thu về đúng cỡ, w × ch = cỡ trên khung vẽ. Trả về chỗ hình đang đứng để vẽ thêm biểu tượng */
export function uonTho(c, tam, im, ten, w, ch, act, t, k, W, H, DAT) {
  const trung = /^t1/.test(ten), tren = /-bay/.test(ten), thu = /-thu/.test(ten), p = (t * NHAY) % 1;
  let len = 0, nen = 0, ng = 0; // nen: nhún xuống; ng: chúi người theo đường nhảy
  if (trung && act !== 'ngu') { const di = act === 'di' || act === 'tung', r = di ? p : (t * 0.42) % 1, m = di ? TREN : 0.24, q = r / m; if (q < 1) len = (di ? 40 : 24) * 4 * q * (1 - q); else if (di) nen = 0.07 * S(((r - m) / (1 - m)) * Math.PI); }
  else if (tren && act !== 'vot') { const q = Math.min(1, p / TREN); len = 58 * 4 * q * (1 - q); ng = -0.2 * (1 - 2 * q); }
  else if (tren) len = 20; else if (thu) nen = 0.1 * S(((p - TREN) / (1 - TREN)) * Math.PI);
  const dam = act === 'vo' ? em(S(t * 4.4) * 1.3) : 0, x0 = (W - w) / 2 + dam * 18 - (act === 'vo' ? 8 : 0), y0 = DAT - ch - len, sw = im.width, sh = im.height, f = ch / sh;
  tam.setTransform(k, 0, 0, k, 0, 0); tam.clearRect(0, 0, W, H);
  if (tren) { tam.translate(x0 + w / 2, y0 + ch / 2); tam.rotate(ng); tam.drawImage(im, -w / 2, -ch / 2, w, ch); c.drawImage(tam.canvas, 0, 0, W, H); return { x0, y0, w, ch, len, dam, W, dau: x0 + w * 0.75 }; }
  // từng hàng: thở, tai và đầu ngả theo nhịp, chân đứng yên
  const tho = (act === 'ngu' ? 0.02 * S(t * 1.2) : 0.008 * S(t * 1.8)) - nen, bh = 2 / f;
  const lac = act === 'hat' ? 8 * S(t * 1.7) : act === 'ngu' ? 0 : act === 'doi' ? 2 * S(t * 0.9) : trung ? 5 * S(t * 1.1) : 3 * S(t * 0.95) + 1.2 * S(t * 2.3);
  for (let y = 0; y < sh; y += bh) { const cao = Math.min(bh + Math.max(0.6, 1.3 / k) / f, sh - y); tam.drawImage(im, 0, y, sw, cao, x0 + lac * (1 - y / sh) ** 1.8, DAT - len - (ch - y * f) * (1 + tho), w, cao * f * (1 + tho)); }
  // từng cột: đầu ở bên phải gật theo động tác
  const gat = trung || thu ? 0 : act === 'an' ? 3 * S(t * 6.5) : act === 'hat' ? 5 * S(t * 3.4) : act === 'doc' ? 2.5 * S(t * 1.5) : act === 'ngu' ? 1.2 * S(t * 1.2) : act === 'doi' ? 2.5 * S(t * 0.9) : 2.2 * S(t * 1.6) + S(t * 2.7), buoc = Math.max(1, Math.round(1.5 * k)) / k;
  for (let b = Math.round(buoc * k), i = Math.max(0, Math.floor((x0 - 20) * k)), x = i / k; x < Math.min(W, x0 + w + 20); i += b, x = i / k) c.drawImage(tam.canvas, i, 0, b, H * k, x, gat * em(((x - x0) / w - 0.38) / 0.3), buoc, H);
  return { x0, y0, w, ch, len, dam, W, dau: x0 + w * (trung ? 0.55 : 0.72) };
}
