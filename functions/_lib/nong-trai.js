// Luật chơi Nông trại Mọt, CHỈ chạy ở máy chủ (/api/farm). Trình duyệt chỉ gửi việc muốn làm và nhận kết quả để hiển thị.
// Giá, tỉ lệ, từ vựng, đáp án, công thức lai (c) nằm trong database (bảng private_data, khoá "nong_trai"), không để trong mã nguồn.
// d = nông trại đã lưu; now = giờ máy chủ; rnd = hàm ngẫu nhiên (thay được khi kiểm thử)
import { raDe } from './de-tap.js';
const GIO = 3600e3;
export class Loi extends Error {}
const chan = (sai, loi) => { if (sai) throw new Loi(loi); };
/** Ngày theo giờ Việt Nam, đổi lúc 0 giờ */
export const ngay = (ms) => new Date(ms + 7 * GIO).toISOString().slice(0, 10);
const so = (x, max = 1e9) => Math.min(max, Math.max(0, Math.floor(+x || 0)));
const mot = (a, rnd) => a[Math.floor(rnd() * a.length)];
const tron = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const co = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const tu = (x) => ({ h: x.h, p: x.p, v: x.v });

const cayCua = (c, k) => c.mua.find((x) => x.k === k) || c.lai.map((x) => laiDu(c, x)).find((x) => x.k === k);
const laiDu = (c, x) => { const h = c.hang[x.hang]; return { gia: 0, tuoi: 1, ban: h.ban, lua: h.lua, gio: h.gio, ...x, lai: true }; };
const bacCua = (c, diem) => c.nguong.filter((x) => diem >= x).length;
const manhHang = (c, h) => [...new Set(c.lai.filter((x) => x.hang === h).flatMap((x) => [...x.tach.join('')]))].filter((z) => !co(c.bo, z));

const moi = (c) => ({ v: 2, xu: c.xu_dau, o: Array(c.so_o).fill(null), chin: {}, trung: { thuong: { am: 0, ap: '', no: 0 }, rong: { am: 0, ap: '', no: 0 } }, thu: [], chinh: 0, hat: {}, chu: {}, biet: [], do: {}, tap_truyen: 0, cau: null, buoi: null });
const loc = (o, dung, max) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => dung(k)).map(([k, n]) => [k, so(n, max)]).filter(([, n]) => n));
/** Vườn lưu từ trước khi máy chủ biết tính xu: số liệu chưa kiểm chứng nên chỉ nhận tới mức trần */
function doiCu(d, c, now, soBai) {
  const t = c.tran_cu, m = moi(c);
  let thu = (Array.isArray(d.thu) ? d.thu : []).filter((p) => p && co(c.loai, p.pet)); if (!thu.length && co(c.loai, d.pet)) thu = [{ ...d, viec: 'dao' }];
  thu = thu.slice(0, t.thu).map((p, i) => ({ id: i + 1, cu: p.id, pet: p.pet, diem: so(p.diem, t.diem), an: '', mon: c.mon[0].k, tap: null, mac: p.mac === 'aogam' && d.do && d.do.aogam ? 'aogam' : '', viec: i < c.toi_da && ['dao', 'vuon', 'boi'].includes(p.viec) ? p.viec : '' }));
  if (thu.length && !thu.some((p) => p.viec)) thu[0].viec = 'dao';
  const chinh = (thu.find((p) => p.cu === d.chinh && p.viec) || thu.find((p) => p.viec) || { id: 0 }).id;
  thu.forEach((p) => { delete p.cu; });
  const o = m.o.map((_, i) => { const p = d.o[i], cay = p && cayCua(c, p.k); return cay && !cay.lai ? { k: p.k, n: so(p.n, cay.tuoi), t: Math.min(now, +p.t || now) } : null; });
  return { ...m, xu: so(d.xu, t.xu), o, thu, chinh, trung: { ...m.trung, thuong: { am: thu.length ? 0 : so(d.am, c.am_du - 1), ap: '', no: thu.length ? 1 : 0 } }, do: d.do && d.do.aogam ? { aogam: 1 } : {}, chin: loc(d.chin, (k) => cayCua(c, k), t.chin), hat: loc(d.hat, (k) => c.lai.some((x) => x.k === k), t.hat), chu: loc(d.chu, (z) => Object.keys(c.hang).some((h) => manhHang(c, h).includes(z)), t.chu), tap_truyen: Math.min(so(d.tap_truyen), soBai, c.truyen.length) };
}
const v2 = (d, c) => { const r = structuredClone(d); for (const t of Object.values(r.trung)) if (t.am >= c.am_du) t.am = 0; return r; }; // quả đã nở thì đếm lại từ đầu cho quả sau
export function chuan(d, c, now, soBai) { return !d || !Array.isArray(d.o) ? moi(c) : d.v === 2 ? v2(d, c) : doiCu(d, c, now, soBai); }

function oDat(p, c, now) {
  if (!p) return { tt: 'trong' };
  const cay = cayCua(c, p.k), con = p.n ? Math.max(0, p.t + cay.gio * GIO - now) : 0, sau = p.n >= cay.tuoi ? 'chin' : 'khat';
  const b = (tt) => (tt === 'chin' ? 3 : cay.lai ? (p.thu ? 2 : p.n ? 1 : 0) : p.n === 0 ? 0 : p.n / cay.tuoi > 0.5 && cay.tuoi > 1 ? 2 : 1);
  return { tt: con > 0 ? 'lon' : sau, cay, con, sau, buoc: b(con > 0 ? 'lon' : sau), buocSau: b(sau) };
}

const cung = (t, a, b) => (t[0] === a && t[1] === b) || (t[0] === b && t[1] === a);
function motChu(c, a, b) { const x = c.lai.find((y) => y.tach.length === 1 && cung([...y.tach[0]], a, b)); if (x) return [x.h, x.p, x.v]; const d = c.chu.find((y) => cung([...y[0]], a, b)); return d ? d.slice(1) : null; }

function taoCau(c, cay, rnd) {
  const kho = [...c.mua, ...c.lai, ...c.tu], w = cay && rnd() < 0.5 ? cay : mot(kho, rnd);
  const [f, hoi] = mot([['v', `${w.h} nghĩa là gì?`], ['h', `“${w.v}” tiếng Trung là gì?`], ['p', `${w.h} đọc thế nào?`]], rnd);
  const khac = []; for (const x of tron(kho, rnd)) if (x.h !== w.h && x[f] !== w[f] && !khac.some((y) => y[f] === x[f])) { khac.push(x); if (khac.length === 3) break; }
  return { hoi, chon: tron([w, ...khac], rnd).map((x) => x[f]), dung: w[f], w: tu(w) };
}

// Trứng thường: mỗi học viên một quả, nở ra một loài trong c.ap (mọt, thỏ). Trứng rồng: chỉ có khi quản trị viên tặng (quaRong).
// Không mua được. Trứng nằm trong kho, muốn ấp lúc nào cũng được, nhưng mỗi lúc chỉ ấp một quả: quả đang ấp nở rồi mới tới quả khác.
// Cả vườn mỗi ngày ấp một lần (chỉ tính lần trả lời đúng), đủ am_du ngày thì nở. quaRong = tổng số trứng rồng đã được tặng.
const soTrung = (d, quaRong) => ({ rong: Math.max(0, (Number(quaRong) || 0) - d.trung.rong.no), thuong: d.trung.thuong.no ? 0 : 1 });
const dsTrung = (d, quaRong) => Object.entries(soTrung(d, quaRong)).filter(([, n]) => n).map(([k]) => k);
const dangAp = (d, quaRong) => dsTrung(d, quaRong).find((k) => d.trung[k].am > 0) || '';
const apRoi = (d, nay) => Object.values(d.trung).some((t) => t.ap === nay);
function trungCua(d, loai, nay, quaRong) {
  chan(!dsTrung(d, quaRong).includes(loai), 'Không có trứng này để ấp.'); const dang = dangAp(d, quaRong);
  chan(dang && dang !== loai, 'Đang ấp một quả rồi, quả đó nở xong mới ấp quả khác nhé.'); chan(apRoi(d, nay), 'Hôm nay ấp rồi, mai ấp tiếp nhé.'); return d.trung[loai];
}
const chinhCua = (d) => d.thu.find((p) => p.id === d.chinh);
const nhanDo = (d, k, n) => { d[k] = n; };
function hai(d, i, c, now, rnd) {
  const p = d.o[i], { tt, cay } = oDat(p, c, now); chan(tt !== 'chin', 'Cây này chưa chín.');
  const thu = (p.thu || 0) + 1; d.xu += cay.ban; d.chin[cay.k] = (d.chin[cay.k] || 0) + 1;
  d.o[i] = cay.lai && thu < cay.lua ? { k: p.k, n: 0, t: now, thu } : null;
  const h = Object.keys(c.hang).find((x) => c.hang[x].nguon === (cay.lai ? cay.hang : 'mua')), manh = h && rnd() < c.hang[h].roi ? mot(manhHang(c, h), rnd) : '';
  if (manh) d.chu[manh] = (d.chu[manh] || 0) + 1;
  return { i, xu: cay.ban, manh, h: cay.h };
}

// Câu hỏi bám bài đang học. de = { kho, cho: { cap, bai } } do máy chủ đọc; chưa có kho đề thì dùng câu hỏi chung như trước.
const NHO = 90; // nhớ chừng này câu gần nhất để không hỏi lại
function deMoi(d, c, de, luc, cay, n, rnd) {
  const p = chinhCua(d) || {}, ds = de ? raDe({ ...de, pet: p.pet, bac: bacCua(c, p.diem || 0), luc, da: d.da || [], n, rnd }) : [];
  if (ds.length === n) { d.da = [...(d.da || []), ...ds.map((x) => x.ma)].slice(-NHO); return ds.map(({ ma, ...x }) => x); }
  return Array.from({ length: n }, () => taoCau(c, cay, rnd));
}
/** Điểm trưởng thành mỗi câu đúng: HSK1 2 điểm, mỗi bậc thêm 2 điểm */
export const diemCau = (cap) => 2 * Math.min(6, Math.max(1, cap || 1));

const VIEC = {
  mo() { return null; },
  gieo(d, c, { i, k }, { now }) {
    chan(!Number.isInteger(i) || i < 0 || i >= c.so_o || d.o[i], 'Ô này không gieo được.');
    const cay = cayCua(c, k); chan(!cay, 'Không có loại hạt này.');
    if (cay.lai) { chan(!d.hat[k], 'Bạn chưa có hạt này.'); if (!--d.hat[k]) delete d.hat[k]; } else { const g = giaHat(d, c, cay); chan(d.xu < g, 'Bạn chưa đủ xu.'); d.xu -= g; }
    d.o[i] = { k, n: 0, t: now }; return { h: cay.h };
  },
  hoi(d, c, { loai, i, k, mon, trung, ban }, { now, rnd, quaRong, de }) {
    // trang mở từ trước (chưa tải lại) không biết hiện từ bị khuyết và nút nghe: chỉ đưa câu kiểu cũ, không đưa câu thiếu đề
    if (ban !== 2) { const thieu = (q) => q && (q.de || q.nghe); de = null; if (thieu(d.cau)) d.cau = null; if (d.buoi && d.buoi.de && d.buoi.de.some(thieu)) d.buoi.de = null; }
    const nay = ngay(now), p = chinhCua(d); let cay = null, nhan = loai;
    if (loai === 'tuoi') { const o = oDat(Number.isInteger(i) ? d.o[i] : null, c, now); chan(o.tt !== 'khat', 'Ô này chưa cần tưới.'); cay = o.cay; nhan += i; }
    else if (loai === 'gieo') { chan(!Number.isInteger(i) || i < 0 || i >= c.so_o || d.o[i], 'Ô này không gieo được.'); cay = cayCua(c, k); chan(!cay, 'Không có loại hạt này.'); chan(cay.lai ? !d.hat[k] : d.xu < giaHat(d, c, cay), cay.lai ? 'Bạn chưa có hạt này.' : 'Bạn chưa đủ xu.'); nhan += i; }
    else if (loai === 'trung') { trungCua(d, trung, nay, quaRong); nhan += trung; }
    else if (loai === 'tap') {
      chan(!p, 'Bạn chưa có thú cưng.'); chan(p.an !== nay, 'Thú cưng đang đói, cho ăn rồi mới tập được.'); chan(p.tap && p.tap.d === nay && p.tap.n >= c.buoi, 'Hôm nay tập đủ rồi, mai tập tiếp nhé.'); chan(!c.tap.includes(mon), 'Không có môn này.');
      if (!d.buoi || d.buoi.d !== nay || d.buoi.id !== p.id) d.buoi = { d: nay, id: p.id, so: 0, dung: 0 };
      if (!d.buoi.de) { const t = d.buoi; t.mon = mon; t.cap = de ? de.cho.cap : 1; t.de = deMoi(d, c, de, mon, null, Math.max(1, c.cau_tap - t.so), rnd); t.tong = t.so + t.de.length; }
      nhan += p.id;
    } else chan(true, 'Không hiểu yêu cầu.');
    // câu chưa trả lời thì hỏi lại đúng câu đó, không cho bốc đến khi gặp câu dễ
    if (!d.cau || d.cau.nhan !== nhan) d.cau = { ...(loai === 'tap' ? d.buoi.de[0] : deMoi(d, c, de, loai, cay, 1, rnd)[0]), nhan, loai, i, trung, id: Math.floor(rnd() * 1e12).toString(36) };
    if (loai === 'gieo') d.cau.k = k; // đổi ý chọn hạt khác thì vẫn câu đó
    const q = d.cau; return { id: q.id, ten: q.ten || '', hoi: q.hoi, de: q.de || '', nghe: q.nghe || '', chon: q.chon, so: loai === 'tap' ? d.buoi.so : 0, tong: loai === 'tap' ? d.buoi.tong : 1, diem: loai === 'tap' ? diemCau(d.buoi.cap) : 0 };
  },
  dap(d, c, { id, chon }, { now, rnd, quaRong }) {
    const q = d.cau; chan(!q || q.id !== id, 'Câu hỏi này đã hết hạn, bạn làm câu mới nhé.');
    d.cau = null; const kq = { dung: chon === q.dung, dap: q.dung, w: q.w }; if (!kq.dung && q.loai !== 'tap') return kq;
    const p = chinhCua(d), nay = ngay(now);
    if (q.loai === 'gieo') return { ...kq, i: q.i, ...VIEC.gieo(d, c, { i: q.i, k: q.k }, { now }) };
    if (q.loai === 'tuoi') { const o = oDat(d.o[q.i], c, now); chan(o.tt !== 'khat', 'Ô này đã được tưới rồi.'); d.o[q.i] = { ...d.o[q.i], n: d.o[q.i].n + 1, t: now }; return { ...kq, i: q.i }; }
    if (q.loai === 'trung') {
      const t = trungCua(d, q.trung, nay, quaRong); t.ap = nay;
      if (++t.am < c.am_du) return { ...kq, am: t.am };
      t.no += 1; t.am = 0; const pet = q.trung === 'rong' ? 'rong' : mot(c.ap, rnd), m = 1 + Math.max(0, ...d.thu.map((x) => x.id)), cho = d.thu.filter((x) => x.viec).length < c.toi_da;
      d.thu.push({ id: m, pet, diem: 0, an: '', mon: c.mon[0].k, tap: null, mac: '', viec: cho ? 'dao' : '' }); if (cho) d.chinh = m;
      return { ...kq, no: pet };
    }
    chan(!p || !d.buoi || d.buoi.d !== nay || d.buoi.id !== p.id, 'Buổi tập đã hết hạn, bạn bắt đầu lại nhé.');
    const b = d.buoi; b.so += 1; if (b.de) b.de.shift(); if (kq.dung) b.dung = (b.dung || 0) + 1; // mỗi câu chỉ trả lời một lần: đúng thì có điểm, sai thì qua câu khác
    if (b.de ? b.de.length : b.so < c.cau_tap) return { ...kq, so: b.so, dem: b.dung };
    const cong = Math.round(diemCau(b.cap) * b.dung * (c.mon.find((m) => m.k === p.mon) || c.mon[0]).he), truoc = bacCua(c, p.diem);
    d.buoi = null; p.diem += cong; p.tap = { d: nay, n: (p.tap && p.tap.d === nay ? p.tap.n : 0) + 1 };
    return { ...kq, xong: true, dem: b.dung, tong: b.so, cong, len: bacCua(c, p.diem) > truoc ? bacCua(c, p.diem) : 0 };
  },
  hai(d, c, { i }, { now, rnd }) { chan(!Number.isInteger(i), 'Không có ô này.'); return { ds: [hai(d, i, c, now, rnd)] }; },
  haihet(d, c, _, { now, rnd }) { const ds = d.o.map((p, i) => (oDat(p, c, now).tt === 'chin' ? i : -1)).filter((i) => i >= 0); chan(!ds.length, 'Chưa có cây nào chín.'); return { ds: ds.map((i) => hai(d, i, c, now, rnd)) }; },
  ghep(d, c, { o }, { rnd }) {
    chan(!Array.isArray(o) || o.length !== 4 || o.some((z) => typeof z !== 'string'), 'Ghép không hợp lệ.');
    const cap = [o.slice(0, 2), o.slice(2)].filter((x) => x[0] || x[1]); if (!cap.length || cap.some((x) => !x[0] || !x[1])) return { loai: 'thieu', chu: [] };
    const can = {}; o.forEach((z) => { if (z && !co(c.bo, z)) can[z] = (can[z] || 0) + 1; });
    if (Object.entries(can).some(([z, n]) => !co(d.chu, z) || d.chu[z] < n)) return { loai: 'het', chu: [] };
    const mat = c.cong + c.gia_bo * o.filter((z) => co(c.bo, z)).length; if (d.xu < mat) return { loai: 'ngheo', can: mat, chu: [] };
    d.xu -= mat;
    const cay = c.lai.find((x) => x.tach.length === cap.length && x.tach.every((t, i) => cung([...t], ...cap[i]))), chu = cap.map((x) => motChu(c, ...x));
    const nho = cay ? [cay.tach.map((t) => [...t].join(' + ')).join(', ') + ` = ${cay.h} ${cay.v}`] : chu.map((x, i) => x && `${cap[i].join(' + ')} = ${x[0]} ${x[2]}`).filter(Boolean);
    d.biet = [...new Set([...nho, ...d.biet])];
    if (!cay) return { loai: chu.every(Boolean) ? 'chu' : 'khong', chu: chu.filter(Boolean), mat };
    Object.entries(can).forEach(([z, n]) => { if (!(d.chu[z] -= n)) delete d.chu[z]; });
    const trung = rnd() < c.ti_le; if (trung) d.hat[cay.k] = (d.hat[cay.k] || 0) + 1;
    return { loai: 'cay', cay: { k: cay.k, ...tu(cay) }, chu: chu.filter(Boolean), trung, mat };
  },
  an(d, c, { mon }, { now }) { const p = chinhCua(d), m = c.mon.find((x) => x.k === mon), nay = ngay(now); chan(!p || !m, 'Không cho ăn được.'); chan(p.an === nay, 'Hôm nay ăn no rồi.'); chan(d.xu < m.gia, 'Bạn chưa đủ xu.'); d.xu -= m.gia; p.an = nay; p.mon = m.k; return { h: m.h }; },
  mac(d, c, { k }) { const p = chinhCua(d); chan(!p || !co(c.ao, k), 'Không mặc được.'); if (!d.do[k]) { chan(d.xu < c.ao[k], 'Bạn chưa đủ xu.'); d.xu -= c.ao[k]; d.do[k] = 1; p.mac = k; } else p.mac = p.mac === k ? '' : k; return null; },
  viec(d, c, { id, viec }) {
    const p = d.thu.find((x) => x.id === id); chan(!p || !['', 'dao', 'vuon', 'boi'].includes(viec), 'Không giao được việc này.');
    const cu = p.viec; p.viec = viec; const ra = d.thu.filter((x) => x.viec);
    if (!ra.length || ra.length > c.toi_da) { p.viec = cu; chan(true, ra.length ? `Vườn đủ ${c.toi_da} con rồi.` : 'Để lại ít nhất một con trong vườn nhé.'); }
    if (!ra.some((x) => x.id === d.chinh)) nhanDo(d, 'chinh', ra[0].id); return null;
  },
  cham(d, c, { id }) { const p = d.thu.find((x) => x.id === id && x.viec); chan(!p, 'Con này đang nghỉ.'); d.chinh = id; return null; },
  truyen(d, c, _, { soBai }) { const n = Math.max(0, Math.min(soBai, c.truyen.length) - d.tap_truyen); d.xu += n * c.qua_tap; d.tap_truyen += n; return { n }; },
};
const giaHat = (d, c, cay) => (cay === c.mua[0] && d.xu < cay.gia && d.o.every((p) => !p) ? 0 : cay.gia); // hết sạch xu và vườn trống: Mọt tặng hạt rẻ nhất

/** Những gì trình duyệt được biết: không có đáp án, không có công thức, cây chưa có thì chỉ hiện dấu hỏi */
export function nhin(d, c, now, soBai, quaRong) {
  const bacDu = (q) => { const b = bacCua(c, q.diem || 0); return { ...q, bac: b, tu: c.nguong[b - 1], den: c.nguong[b] || 0 }; }, p = bacDu(chinhCua(d) || {}), mo = Math.min(soBai, c.truyen.length);
  const o = d.o.map((q) => { const x = oDat(q, c, now); return q ? { k: q.k, tt: x.tt, con: x.con, sau: x.sau, buoc: x.buoc, buocSau: x.buocSau, ...tu(x.cay) } : null; });
  const biet = (k) => d.chin[k] || d.hat[k] || d.o.some((q) => q && q.k === k);
  return {
    s: { xu: d.xu, o, chin: d.chin, trung: dsTrung(d, quaRong).map((k) => ({ k, so: soTrung(d, quaRong)[k], am: d.trung[k].am, dang: k === dangAp(d, quaRong), ap: apRoi(d, ngay(now)) })), thu: d.thu.map(bacDu), chinh: d.chinh, bac: p.bac, tu: p.tu, den: p.den, hat: d.hat, chu: d.chu, biet: d.biet, do: d.do, tap_truyen: d.tap_truyen, pet: p.pet || '', diem: p.diem || 0, an: p.an || '', mon: p.mon || c.mon[0].k, tap: p.tap || null, mac: p.mac || '', nay: ngay(now), mai: GIO * 24 - ((now + 7 * GIO) % (GIO * 24)) },
    bang: {
      mua: c.mua.map((x) => ({ k: x.k, ...tu(x), gia: giaHat(d, c, x), ban: x.ban, tuoi: x.tuoi })), lai: c.lai.map((x) => { const y = laiDu(c, x); return biet(x.k) ? { k: x.k, ...tu(x), lua: y.lua, gio: y.gio, ban: y.ban } : { k: x.k }; }),
      hang: Object.values(c.hang).map((h) => ({ ten: h.ten, tu: h.tu, roi: h.roi })), bo: Object.keys(c.bo), gia_bo: c.gia_bo, cong: c.cong, ti_le: c.ti_le, mon: c.mon, ao: c.ao, am_du: c.am_du, cau_tap: c.cau_tap, buoi: c.buoi, toi_da: c.toi_da, qua_tap: c.qua_tap,
      truyen: c.truyen.slice(0, d.tap_truyen), truyen_tong: c.truyen.length, truyen_moi: Math.max(0, mo - d.tap_truyen), truyen_ke: mo > d.tap_truyen ? c.truyen[d.tap_truyen].t : '',
    },
  };
}
/** Làm một việc: trả về { d: bản lưu mới, kq, doi: có thay đổi không }. Sai luật thì ném Loi, không đổi gì */
export function lamViec(cu, c, viec, ts, { now, rnd = Math.random, soBai = 0, quaRong = 0, de = null }) {
  chan(!co(VIEC, viec), 'Không hiểu yêu cầu.');
  const d = chuan(cu, c, now, soBai), kq = VIEC[viec](d, c, ts && typeof ts === 'object' ? ts : {}, { now, rnd, soBai, quaRong, de });
  return { d, kq, doi: viec !== 'mo' || !!(cu && cu.v !== 2) };
}
