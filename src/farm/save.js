// Tên gọi và cách hiển thị của nông trại. Mọi luật chơi, giá, đáp án và xu do máy chủ giữ (functions/_lib/nong-trai.js).
export const PETS = { mot: { ten: 'Mọt con', h: '书虫' }, tho: { ten: 'Thỏ con', h: '小兔' }, rong: { ten: 'Rồng con', h: '小龙' } };
export const VIEC = { dao: ['🐾', 'Dạo chơi'], vuon: ['🪴', 'Làm vườn'], boi: ['🏊', 'Bơi'], '': ['💤', 'Nghỉ'] };
export const raVuon = (s) => s.thu.filter((p) => p.viec);
/** Tình trạng một ô lúc này, đếm ngược từ số máy chủ đưa: trong | khat | lon | chin */
export function oDat(p, luc) {
  if (!p) return { tt: 'trong' };
  const con = Math.max(0, p.con - (Date.now() - luc));
  return { tt: con > 0 ? 'lon' : p.sau, c: p, con, buoc: con > 0 ? p.buoc : p.buocSau };
}
export const conLai = (ms) => { const m = Math.ceil(ms / 60e3); if (m >= 1440) return `${Math.floor(m / 1440)} ngày${m % 1440 >= 60 ? ' ' + Math.floor((m % 1440) / 60) + ' giờ' : ''}`; return m >= 60 ? `${Math.floor(m / 60)} giờ${m % 60 ? ' ' + (m % 60) + 'p' : ''}` : `${m} phút`; };
