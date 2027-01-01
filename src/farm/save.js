// Tên gọi và cách hiển thị của nông trại. Mọi luật chơi, giá, đáp án và xu do máy chủ giữ (functions/_lib/nong-trai.js).
export const PETS = { mot: { ten: 'Mọt con', h: '书虫' }, tho: { ten: 'Thỏ con', h: '小兔' }, rong: { ten: 'Rồng con', h: '小龙' }, phuong: { ten: 'Phượng hoàng', h: '凤凰' }, kylan: { ten: 'Kỳ lân', h: '麒麟' }, gautruc: { ten: 'Gấu trúc', h: '熊猫' }, cao: { ten: 'Cáo đỏ', h: '狐狸' }, huou: { ten: 'Hươu sao', h: '小鹿' }, hac: { ten: 'Hạc tiên', h: '仙鹤' } };
// hoá hình người: chỉ phượng, kỳ lân bậc 6; nhớ trên máy này vì chỉ là cách hiển thị
const HOA = (id) => 'mot_hoa_hinh_' + id;
export const coHoa = (p) => p.bac > 5 && (p.pet === 'phuong' || p.pet === 'kylan');
export const dangHoa = (p, id = p.id) => { try { return coHoa(p) && localStorage.getItem(HOA(id)) === '1'; } catch { return false; } };
export const datHoa = (id, v) => { try { localStorage.setItem(HOA(id), v ? '1' : ''); } catch { /* */ } };
export const VIEC = { dao: ['🐾', 'Dạo chơi'], vuon: ['🪴', 'Làm vườn'], boi: ['🏊', 'Bơi'], '': ['💤', 'Nghỉ'] };
export const raVuon = (s) => s.thu.filter((p) => p.viec);
/** Tình trạng một ô lúc này, đếm ngược từ số máy chủ đưa: trong | khat | lon | chin */
export function oDat(p, luc) {
  if (!p) return { tt: 'trong' };
  const con = Math.max(0, p.con - (Date.now() - luc));
  return { tt: con > 0 ? 'lon' : p.sau, c: p, con, buoc: con > 0 ? p.buoc : p.buocSau };
}
export const conLai = (ms) => { const m = Math.ceil(ms / 60e3); if (m >= 1440) return `${Math.floor(m / 1440)} ngày${m % 1440 >= 60 ? ' ' + Math.floor((m % 1440) / 60) + ' giờ' : ''}`; return m >= 60 ? `${Math.floor(m / 60)} giờ${m % 60 ? ' ' + (m % 60) + 'p' : ''}` : `${m} phút`; };
