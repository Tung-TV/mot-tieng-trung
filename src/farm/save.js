// Lưu nông trại trong trình duyệt theo tài khoản; may.js gửi lên máy chủ để đổi máy vẫn còn. Chưa chống sửa xu.
// Trước khi cho xu mua được thứ có giá trị phải chuyển phần tính xu lên máy chủ (xem docs đề cương, mục 11).
import { cropOf } from './crops.js';
import { roiManh } from './lai.js';

const GIO = 3600e3, KEY = (u) => 'mot_farm_' + (u ? u.id : 'khach');
export const SO_O = 6, CAU_TAP = 3, BUOI_NGAY = 2;
/** Điểm trưởng thành cần cho bậc 1–6 */
export const NGUONG = [0, 100, 400, 1000, 2000, 4000];
export const bacCua = (d) => NGUONG.filter((x) => (d || 0) >= x).length || 1;
const moi = () => ({ xu: 20, o: Array(SO_O).fill(null), an: '', tua: 0, chin: {}, am: 0, pet: '', mon: 'baozi', diem: 0, tap: null, tap_truyen: 0, do: {}, mac: '', thu: [], chinh: 0, trung: 0, hat: {}, chu: {}, biet: [] });

/* Nhiều thú cưng: thu = tất cả các con, chinh = con đang chăm. Các ô pet, diem, an… ở ngoài luôn là của con đang chăm. */
const CUA_CON = ['pet', 'diem', 'an', 'mon', 'tap', 'mac'];
const lay = (p) => Object.fromEntries(CUA_CON.map((k) => [k, p[k]]));
export const TOI_DA = 3; // số con cùng ra vườn
export const VIEC = { dao: ['🐾', 'Dạo chơi'], vuon: ['🪴', 'Làm vườn'], boi: ['🏊', 'Bơi'], '': ['💤', 'Nghỉ'] };
const dongBo = (s) => (s.chinh ? { ...s, thu: s.thu.map((p) => (p.id === s.chinh ? { ...p, ...lay(s) } : p)) } : s);
export const raVuon = (s) => s.thu.filter((p) => p.viec);
/** Đổi việc cho một con; '' = nghỉ. Con đang chăm mà đi nghỉ thì chuyển sang con khác đang ở vườn */
export function giaoViec(s, id, viec) {
  const x = dongBo(s), thu = x.thu.map((p) => (p.id === id ? { ...p, viec } : p)), ra = thu.filter((p) => p.viec);
  if (!ra.length || ra.length > TOI_DA) return x;
  const c = ra.find((p) => p.id === x.chinh) || ra[0]; return { ...x, thu, chinh: c.id, ...lay(c) };
}
export function chamCon(s, id) { const x = dongBo(s), p = x.thu.find((q) => q.id === id); return p && p.viec ? { ...x, chinh: id, ...lay(p) } : x; }
/** Thêm một con mới nở và chuyển sang chăm nó; vườn đủ chỗ thì ra dạo luôn */
export function themCon(s, pet, diem = 0) {
  const x = dongBo(s), id = 1 + Math.max(0, ...x.thu.map((p) => p.id)), con = { id, pet, diem, an: '', mon: 'baozi', tap: null, mac: '' };
  if (raVuon(x).length < TOI_DA) return { ...x, thu: [...x.thu, { ...con, viec: 'dao' }], chinh: id, ...lay(con) };
  return { ...x, thu: [...x.thu, { ...con, viec: '' }] };
}
function chuan(s) {
  let thu = (Array.isArray(s.thu) ? s.thu : []).filter((p) => p && PETS[p.pet]).map((p) => ({ mon: 'baozi', tap: null, mac: '', an: '', ...p, diem: Math.max(0, +p.diem || 0), viec: VIEC[p.viec] ? p.viec : '' }));
  if (!thu.length && PETS[s.pet]) thu = [{ id: 1, viec: 'dao', ...lay(s) }]; // bản cũ chỉ có một con
  let n = 0; thu.forEach((p) => { if (p.viec && ++n > TOI_DA) p.viec = ''; }); if (thu.length && !n) thu[0].viec = 'dao';
  const c = thu.find((p) => p.id === s.chinh && p.viec) || thu.find((p) => p.viec);
  return c ? { ...s, thu, chinh: c.id, ...lay(c) } : { ...s, thu, chinh: 0, pet: '' };
}
const nho = {}; // trình duyệt chặn lưu trữ thì giữ trong bộ nhớ, vẫn chơi được tới khi đóng trang

// Trứng Thường: nở ngẫu nhiên, các loài đều nhau. Bản thử ấp bằng 3 câu đúng; bản thật theo đề cương (7 ngày điểm danh).
export const AM_DU = 3;
export const PETS = { mot: { ten: 'Mọt con', h: '书虫', p: 'shūchóng', v: 'mọt sách' }, tho: { ten: 'Thỏ con', h: '小兔', p: 'xiǎotù', v: 'thỏ con' }, rong: { ten: 'Rồng con', h: '小龙', p: 'xiǎolóng', v: 'rồng con' } };
export const noTrung = () => { const k = Object.keys(PETS); return k[Math.floor(Math.random() * k.length)]; };

// Bản thô + dấu đồng bộ cho may.js. ban = số hiệu lần sửa chưa gửi lên (0 = đã gửi hết)
const lay1 = (k) => { try { const t = localStorage.getItem(k); if (t) return JSON.parse(t); } catch { /* bị chặn */ } return nho[k] || null; };
const dat1 = (k, v) => { nho[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } };
export const docTho = (uid) => { const s = lay1('mot_farm_' + uid); return s && Array.isArray(s.o) ? s : null; };
export const dau = (uid) => lay1('mot_farm_' + uid + '_m') || { rev: 0, ban: 0 };
export const datDau = (uid, v) => dat1('mot_farm_' + uid + '_m', v);
/** Ghi bản lấy từ máy chủ, báo cho nông trại và thú cưng đang mở đọc lại */
export const viet = (uid, s) => { dat1('mot_farm_' + uid, s); dispatchEvent(new Event('mot-nt-moi')); };

export function doc(user) {
  try {
    let t = null;
    try { t = localStorage.getItem(KEY(user)); } catch { /* bị chặn */ }
    const s = t ? JSON.parse(t) : nho[KEY(user)];
    if (!s || !Array.isArray(s.o)) return moi();
    const o = Array.from({ length: SO_O }, (_, i) => (s.o[i] && cropOf(s.o[i].k) ? s.o[i] : null));
    return chuan({ ...moi(), ...s, xu: Math.max(0, Math.floor(+s.xu || 0)), pet: PETS[s.pet] ? s.pet : '', diem: Math.max(0, +s.diem || 0), o });
  } catch { return moi(); }
}
export const ghi = (user, x) => { const s = dongBo(x); nho[KEY(user)] = s; try { localStorage.setItem(KEY(user), JSON.stringify(s)); } catch { /* hết chỗ hoặc bị chặn: vẫn chơi được trong phiên này */ } if (user) { const m = dau(user.id); datDau(user.id, { rev: m.rev || 0, ban: (m.ban || 0) + 1 + Math.random() }); dispatchEvent(new CustomEvent('mot-nt-ghi', { detail: user.id })); } return s; };
export const gioNay = (s) => Date.now() + (s.tua || 0);
/** Ngày theo giờ Việt Nam, đổi lúc 0 giờ */
export const ngay = (ms) => new Date(ms + 7 * GIO).toISOString().slice(0, 10);

/** Tình trạng một ô: trong | khat | lon | chin */
export function oDat(p, now) {
  if (!p) return { tt: 'trong' };
  const c = cropOf(p.k), con = p.n ? Math.max(0, p.t + c.gio * GIO - now) : 0;
  const tt = con > 0 ? 'lon' : p.n >= c.tuoi ? 'chin' : 'khat';
  if (c.lai) return { tt, c, con, buoc: tt === 'chin' ? 3 : p.thu ? 2 : p.n ? 1 : 0 }; // cây lai thu nhiều lần
  return { tt, c, con, buoc: tt === 'chin' ? 3 : p.n === 0 ? 0 : p.n / c.tuoi > 0.5 && c.tuoi > 1 ? 2 : 1 };
}
/** Hái một ô đã chín: trả về bản lưu mới. Cây lai còn lứa thì ở lại ô, tưới tiếp là ra lứa sau */
export function haiO(x, i) {
  const p = x.o[i], { tt, c } = oDat(p, gioNay(x)); if (tt !== 'chin') return x;
  const thu = (p.thu || 0) + 1, con = c.lai && thu < c.lua ? { k: p.k, n: 0, t: gioNay(x), thu } : null, r = roiManh(c);
  return { ...x, xu: x.xu + c.ban, chin: { ...x.chin, [c.k]: (x.chin[c.k] || 0) + 1 }, o: x.o.map((q, j) => (j === i ? con : q)), chu: r ? { ...x.chu, [r]: (x.chu[r] || 0) + 1 } : x.chu };
}
export const conLai = (ms) => { const m = Math.ceil(ms / 60e3); if (m >= 1440) return `${Math.floor(m / 1440)} ngày${m % 1440 >= 60 ? ' ' + Math.floor((m % 1440) / 60) + ' giờ' : ''}`; return m >= 60 ? `${Math.floor(m / 60)} giờ${m % 60 ? ' ' + (m % 60) + 'p' : ''}` : `${m} phút`; };
