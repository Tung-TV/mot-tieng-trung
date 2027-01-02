// Ra đề cho thú cưng tập luyện, trồng cây, tưới cây, ấp trứng. CHỈ chạy ở máy chủ.
// Câu hỏi lấy từ các bài của bậc HSK đang học, tính từ bài đang học trở về trước, cộng kho câu tự soạn. Câu nào cũng ngắn.
// Mỗi loài, mỗi bậc thú, mỗi lúc được chia một phần kho riêng; hết phần riêng mới dùng chung. Câu vừa hỏi thì không hỏi lại.
const tron = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const bam = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
export const LOAI = ['mot', 'tho', 'rong', 'gautruc', 'cao', 'huou', 'hac', 'phuong', 'kylan'];
const LUC = ['chay', 'vo', 'doc', 'hat', 'tuoi', 'gieo', 'trung'];
const TEN = { tu: 'Từ vựng', han: 'Chữ Hán', am: 'Pinyin', np: 'Ngữ pháp', doc: 'Đọc hiểu' };
// mỗi lúc hỏi gì; trồng, tưới, ấp chỉ hỏi nhanh từ, chữ, cách đọc và nghiêng về sở trường của loài đó
const MON = { chay: { tu: 1 }, vo: { han: 0.5, np: 0.5 }, doc: { doc: 1 }, hat: { am: 1 } }, CHUNG = { tu: 0.5, han: 0.25, am: 0.25 };
const GIOI = { mot: 'doc', tho: 'tu', rong: 'am', gautruc: 'han', cao: 'np', huou: 'tu', hac: 'doc', phuong: 'am', kylan: 'han' };

/** Học viên đang học tới đâu: hoc = { last: '3-5', bai: { '3-5': 'doing' | 'done' } } → { cap, bai }.
 *  Mở xem thử một bài bậc cao thì chưa tính là đang học bậc đó: phải học xong ít nhất một bài của bậc đó. */
export function dangHoc(hoc) {
  const tach = (k) => { const m = /^([1-6])-(\d{1,2})$/.exec(k || ''); return m ? { cap: +m[1], n: +m[2] } : null; };
  const xong = Object.entries((hoc && hoc.bai) || {}).filter(([, s]) => s === 'done').map(([k]) => tach(k)).filter(Boolean), cuoi = tach(hoc && hoc.last);
  const cap = cuoi && (!xong.length || xong.some((x) => x.cap === cuoi.cap)) ? cuoi.cap : xong.length ? Math.max(...xong.map((x) => x.cap)) : 1;
  return { cap, bai: Math.max(1, cuoi && cuoi.cap === cap ? cuoi.n : 0, ...xong.filter((x) => x.cap === cap).map((x) => x.n)) };
}
/** Chọn bài để lấy từ: luôn có bài đang học, thêm tối đa 4 bài trước đó */
export const chonBai = ({ bai }, rnd) => [bai, ...tron(Array.from({ length: bai - 1 }, (_, i) => i + 1), rnd).slice(0, 4)];

const HAN = /\p{Script=Han}/u, chu = (s) => [...s].filter((c) => HAN.test(c));
const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1); // chữ đầu viết hoa như nhau để không lộ đáp án
const gon = (m) => { const x = String(m || '').replace(/\([^)]*\)|（[^）]*）/g, '').split(/[;；\n]/)[0].trim().replace(/[.。]$/, '').replace(/tiếng trung\b/i, 'tiếng Trung').replace(/ả rập/i, 'Ả Rập'); return hoa(x.length > 34 ? x.slice(0, 34).replace(/[\s,，][^\s,，]*$/, '') : x); };
const so = (s) => s.toLowerCase().normalize('NFC').replace(/[.,!?;:…“”"'’]/g, ' ').replace(/\s+/g, ' ').trim();
const gan = (a, b) => { const x = so(a).split(/ ?[,/] ?/), y = so(b).split(/ ?[,/] ?/); return x.some((i) => y.some((j) => i === j || (i.length > 2 && j.includes(i)) || (j.length > 2 && i.includes(j)))); };
const THANH = ['āáǎà', 'ēéěè', 'īíǐì', 'ōóǒò', 'ūúǔù', 'ǖǘǚǜ'];
/** Cùng âm khác thanh: đổi dấu thanh của một âm tiết */
function saiThanh(p, rnd) {
  const ra = []; [...p].forEach((c, i) => { const h = THANH.find((x) => x.includes(c)); if (h) for (const d of h) if (d !== c) ra.push([...p].map((z, j) => (j === i ? d : z)).join('')); });
  return tron([...new Set(ra)], rnd);
}
const TAP_TU = new Set(['Danh từ', 'Động từ', 'Tính từ', 'Phó từ', 'Lượng từ', 'Liên từ', 'Giới từ', 'Đại từ', 'Số từ']);

/** Liệt kê mọi câu có thể hỏi. Mỗi câu: id, k (loại), d (dạng), muc 1–3, n (bài), goc (từ gốc), lam() dựng câu, không dựng được thì trả null */
function lietKe(kho, den, rnd, cap) {
  const tu = [], ra = [], thay = new Set();
  for (const l of kho.bai) for (const v of l.vocab || []) { const h = String(v.h || '').split(/[/／|]/)[0].trim(), m = gon(v.m); if (!HAN.test(h) || h.length > 6 || !v.p || !m || h === '专名' || thay.has(h)) continue; thay.add(h); tu.push({ h, p: String(v.p).split(/[/／|]/)[0].trim().normalize('NFC'), v: m, t: v.t, n: l.n, e: (v.e || []).filter((e) => e[0] && e[2] && e[0].length <= 24 && e[2].length <= 60) }); }
  const w = (x) => ({ h: x.h, p: x.p, v: x.v }), cung = (x) => { const t = tron(tu.filter((y) => y.h !== x.h && !gan(y.v, x.v)), rnd); return TAP_TU.has(x.t) ? [...t.filter((y) => y.t === x.t), ...t.filter((y) => y.t !== x.t)] : t; };
  const lay = (ds, f, dung, sai) => { const kq = []; for (const y of ds) { const z = f(y); if (z && ![dung, ...kq].some((o) => so(o) === so(z) || (/[a-zà-ỹ]/i.test(z) && !sai && gan(o, z)))) kq.push(z); if (kq.length === 3) return kq; } return null; };
  const them = (id, k, d, muc, n, goc, lam) => ra.push({ id, k, d, muc, n, goc, lam });
  const q = (hoi, dung, khac, them2) => (khac ? { hoi, dung, khac, ...them2 } : null);
  for (const x of tu) {
    const dai = x.h.length, gd = (ds) => [...ds.filter((y) => y.h.length === dai), ...ds.filter((y) => y.h.length !== dai)];
    them('v' + x.h, 'tu', 'v', 1, x.n, x.h, () => q('Từ này nghĩa là gì?', x.v, lay(cung(x), (y) => y.v, x.v), { de: x.h, w: w(x) }));
    them('h' + x.h, 'tu', 'h', 1, x.n, x.h, () => q(`“${x.v}” tiếng Trung là gì?`, x.h, lay(gd(cung(x)), (y) => y.h, x.h), { w: w(x) }));
    them('p' + x.h, 'am', 'p', 1, x.n, x.h, () => q('Từ này đọc thế nào?', x.p, lay(cung(x), (y) => y.p, x.p, true), { de: x.h, w: w(x) }));
    them('t' + x.h, 'am', 't', 2, x.n, x.h, () => { const s = saiThanh(x.p, rnd); return q('Chọn đúng thanh điệu', x.p, s.length > 2 ? s.slice(0, 3) : null, { de: x.h, w: w(x) }); });
    them('n' + x.h, 'am', 'n', 2, x.n, x.h, () => q('Nghe rồi chọn chữ đúng', x.h, lay(gd(cung(x)).filter((y) => y.p !== x.p), (y) => y.h, x.h), { nghe: x.h, w: w(x) }));
    them('g' + x.h, 'am', 'g', 3, x.n, x.h, () => q('Nghe rồi chọn nghĩa đúng', x.v, lay(cung(x).filter((y) => y.p !== x.p), (y) => y.v, x.v), { nghe: x.h, w: w(x) }));
    them('d' + x.h, 'han', 'd', 1, x.n, x.h, () => q(`Chữ nào đọc là “${x.p}”?`, x.h, lay(gd(cung(x)).filter((y) => so(y.p) !== so(x.p)), (y) => y.h, x.h), { w: w(x) }));
    if (dai > 1 && dai < (cap > 2 ? 5 : 3) && chu(x.h).length === dai) [...x.h].forEach((c, i) => { // khuyết một chữ trong từ
      const de = [...x.h].map((z, j) => (j === i ? '＿' : z)).join('');
      them('k' + i + x.h, 'han', 'k', 2, x.n, x.h, () => q(`Chữ nào còn thiếu? (${x.p}: ${x.v})`, c, lay(tron(tu, rnd).flatMap((y) => chu(y.h)).filter((z) => !x.h.includes(z) && !tu.some((y) => y.h === de.replace('＿', z))), (z) => z, c), { de, w: w(x) }));
    });
    x.e.forEach((e, i) => {
      const cau = { h: e[0], p: e[1] || '', v: e[2] }, manh = e[0].split(x.h);
      if (manh.length === 2 && e[0].length > dai + 2) them('c' + i + x.h, 'tu', 'c', e[0].length > 12 ? 3 : 2, x.n, x.h, () => q(`“${e[2].replace(/[.。]$/, '')}”. Chọn từ còn thiếu`, x.h, lay(gd(cung(x)).filter((y) => !e[0].includes(y.h)), (y) => y.h, x.h), { de: manh.join('＿＿'), w: cau }));
      if (chu(e[0]).length > 3) {
        const khac = () => tron(tu.filter((y) => y.h !== x.h).flatMap((y) => y.e), rnd).filter((z) => !gan(z[2], e[2]));
        them('e' + i + x.h, 'doc', 'e', e[0].length > 12 ? 2 : 1, x.n, x.h, () => q('Câu này nghĩa là gì?', e[2], lay(khac(), (z) => z[2], e[2]), { de: e[0], w: cau }));
        if (e[0].length < 17) them('f' + i + x.h, 'doc', 'f', 3, x.n, x.h, () => q(`“${e[2].replace(/[.。]$/, '')}” là câu nào?`, e[0], lay(khac().filter((z) => z[0].length < 20), (z) => z[0], e[0]), { w: cau }));
      }
    });
  }
  for (const s of kho.soan) if (s.b <= den) { const day = s.de.includes('＿＿') ? s.chon[0].split('……').reduce((t, z) => t.replace('＿＿', z), s.de) : ''; them(s.id, s.k, s.k === 'np' ? 'q' : 'r', 3 - (rnd() < 0.5), s.b, s.id, () => q(s.hoi, s.chon[0], s.chon.slice(1), { de: s.de, w: { h: day || s.de, p: '', v: s.v } })); }
  return ra;
}
/** Ra n câu. kho = { bai: [{ n, vocab }], soan: [...] }; cho = { cap, bai } của học viên; da = mã các câu vừa hỏi */
export function raDe({ kho, cho, pet, bac, luc, da = [], n, rnd }) {
  const ds = lietKe(kho, cho.bai, rnd, cho.cap), phan = Math.max(0, LOAI.indexOf(pet)) + 2 * (bac || 1) + Math.max(0, LUC.indexOf(luc)), muon = bac > 4 ? 3 : bac > 2 ? 2 : 1, cu = new Set(da), ti = { ...(MON[luc] || CHUNG) };
  if (!MON[luc] && ti[GIOI[pet]]) ti[GIOI[pet]] += 0.25;
  const diem = ds.map((x) => { const m = bam(x.id); return { ...x, ma: (m % 46656).toString(36), diem: rnd() + (m % LOAI.length === phan % LOAI.length ? 2 : 0) - Math.abs(x.muc - muon) * 0.9 + (x.n === cho.bai ? 0.35 : 0) + (x.d === 'q' || x.d === 'r' ? 0.5 : 0) }; }).map((x) => (cu.has(x.ma) ? { ...x, diem: x.diem - 9 } : x)).sort((a, b) => b.diem - a.diem);
  const kq = [], dem = {}, goc = new Set();
  const boc = () => { const t = Object.entries(ti), tong = t.reduce((s, [, v]) => s + v, 0); let r = rnd() * tong; for (const [k, v] of t) if ((r -= v) < 0) return k; return t[0][0]; };
  for (let i = 0; i < n; i++) {
    const k = boc(), hop = (x) => !goc.has(x.goc) && !kq.some((y) => y.id === x.id); let c = null;
    for (const loc of [(x) => x.k === k && (dem[x.d] || 0) < 2, (x) => x.k === k, () => true]) { for (const x of diem) if (hop(x) && loc(x)) { const z = x.lam(); if (z) { c = { x, z }; break; } } if (c) break; }
    if (!c) break; const { x, z } = c; goc.add(x.goc); dem[x.d] = (dem[x.d] || 0) + 1;
    kq.push({ id: x.id, ma: x.ma, ten: `HSK${cho.cap} · ${TEN[x.k]}`, hoi: z.hoi, de: z.de || '', nghe: z.nghe || '', chon: tron([z.dung, ...z.khac], rnd), dung: z.dung, w: z.w });
  }
  return kq.map(({ id, ...x }) => x); // mã từ gốc không gửi đi đâu cả
}
