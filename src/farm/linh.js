// Linh thú huyền thoại: phượng (bay) và kỳ lân (phi nước kiệu), hình trong src/farm/phuong, src/farm/kylan. Tên hình: p hoặc k + bậc (1 đến 6, 7 = hoá hình người) + động tác.
// Bậc 1 còn trong vỏ trứng nên chỉ nhảy tưng tưng. Chỉ bậc 6 có hoạt cảnh riêng ('canh': phượng gọi cây ngô đồng rồi bay lên đậu, kỳ lân gọi mây ngũ sắc rồi nằm lên) và hoá hình người.
// Thú Hiếm (gấu trúc, cáo, hươu: phi bằng hai dáng thu chân, duỗi chân) và thú Quý (hạc: bay như phượng) vẽ chung cách, nhưng không có hoạt cảnh, không có nền, không hoá hình: những thứ đó chỉ dành cho huyền thoại.
import { NHAY, TREN } from './dao.js';
import { CANH_HAC, KT_HIEM, LECH_HIEM } from './hiem-so.js';
const S = Math.sin, em = (p) => { const q = Math.max(0, Math.min(1, p)); return q * q * (3 - 2 * q); }, mem = (a, b, x) => em((x - a) / (b - a));
// g: chữ đầu tên hình; w, h: khung vẽ (cao hơn thú khác để chứa hoạt cảnh); ti: tỉ lệ từ ảnh gốc ra khung vẽ ở từng bậc; be: bề ngang lúc di chuyển
export const LINH = {
  phuong: { g: 'p', w: 600, h: 560, ti: [0, 0.56, 0.6, 0.65, 0.66, 0.71, 0.62, 0.74], be: [0, 180, 262, 294, 308, 322, 335, 300] },
  kylan: { g: 'k', w: 600, h: 480, ti: [0, 0.56, 0.62, 0.68, 0.71, 0.74, 0.68, 0.74], be: [0, 170, 262, 326, 340, 344, 328, 190] },
  gautruc: { g: 'g', w: 600, h: 480, ti: [0, 0.5, 0.72, 0.78, 0.78, 0.8, 0.84], be: [0, 150, 260, 281, 305, 335, 353] },
  cao: { g: 'c', w: 600, h: 480, ti: [0, 0.48, 0.66, 0.7, 0.74, 0.76, 0.78], be: [0, 140, 240, 253, 272, 310, 320] },
  huou: { g: 'h', w: 600, h: 480, ti: [0, 0.5, 0.74, 0.8, 0.84, 0.86, 0.92], be: [0, 160, 210, 227, 306, 339, 332] },
  hac: { g: 's', w: 600, h: 480, ti: [0, 0.5, 0.52, 0.58, 0.7, 0.72, 0.76], tb: [0, 0, 0.58, 0.62, 0.7, 0.72, 0.76], be: [0, 140, 246, 263, 297, 330, 348] },
};
const LOAI = Object.fromEntries(Object.entries(LINH).map(([k, v]) => [v.g, k]));
/** Chỉ huyền thoại mới có hoạt cảnh, nền và hoá hình */
export const huyenThoai = (loai) => loai === 'phuong' || loai === 'kylan';
/** Con biết bay (phượng, hạc); các con còn lại trong LINH thì phi dưới đất */
export const laChim = (loai) => loai === 'phuong' || loai === 'hac';
export const laPhi = (loai) => !!LINH[loai] && !laChim(loai);
// mỗi bậc có những hình động tác nào; động tác khác thì về dáng đứng
const DI = { di: 'bay', chay: 'bay', buoc: 'bay', tung: 'bay' }, VO = { di: 'vui', chay: 'vui', buoc: 'vui', tung: 'vui', vo: 'vui', vun: 'vui' }, NG = { di: 'luot', chay: 'luot', buoc: 'luot', tung: 'luot', vot: 'luot', an: 'ngoi', vo: 'chao', hat: 'chao' };
const CO = { 1: ['an', 'doc', 'hat', 'ngu'], 7: ['ngoi', 'luot', 'doc', 'ngu', 'chao'] }, CO_GIUA = ['an', 'ngu', 'doc', 'hat', 'vo', 'vun', 'vot'];
export const hinhLinh = (loai, bac, act) => { const a = (bac < 2 ? VO : bac > 6 ? NG : DI)[act] || act; return `${LINH[loai].g}${bac}-${a === 'bay' || (bac < 2 && a === 'vui' && act !== 'vui') || (CO[bac] || CO_GIUA).includes(a) && !(a === 'vot' && laChim(loai)) || (a === 'canh' && bac === 6 && huyenThoai(loai)) ? a : 'dung'}`; };
export const laLinh = (ten) => /^[pkgchs][1-7]-/.test(ten);
// động tác ghép từ nhiều hình: phải tải đủ mới vẽ
const GHEP = { 'p-bay': ['c1', 'c2', 'c3', 'c4'], 'p-vo': ['dung', 'hat'], 'p-canh': ['dung', 'c1', 'c2', 'c3', 'c4', 'cay', 'dau'], 'k-bay': ['di1', 'di2', 'b1', 'b2'], 'k-vo': ['dung', 'di1', 'di2'], 'k-vot': ['di2'], 'k-canh': ['dung', 'nam', 'may'], '1-dung': ['dung', 'vui'], 's-bay': ['c1', 'c2', 'c3', 'c4'], 's-vo': ['dung', 'c1', 'c2', 'c3', 'c4'], ...Object.fromEntries(['g', 'c', 'h'].flatMap((g) => [[g + '-bay', ['ch1', 'ch2']], [g + '-vo', ['dung', 'ch1', 'ch2']], [g + '-vot', ['ch2']]])) };
export const canHinh = (ten) => { const a = ten.slice(3), d = GHEP[ten[0] + '-' + a] || GHEP[ten[1] + '-' + a]; return d ? d.map((x) => ten.slice(0, 3) + x) : [ten]; };
const MOI = ['dung', 'di', 'an', 'ngu', 'doc', 'hat', 'vo', 'vun', 'vot', 'canh', 'ngoi'];
export const moiHinh = (loai, bac) => [...new Set(MOI.flatMap((a) => canHinh(hinhLinh(loai, bac, a))))];
export const dangLinh = (loai) => Object.fromEntries([1, 2, 3, 4, 5, 6, 7].flatMap((b) => (b > 6 && !huyenThoai(loai) ? [] : MOI).map((a) => hinhLinh(loai, b, a)).map((t) => [t, { rong: LINH[loai].be[b], khong: /luot|vot/.test(t) || (laChim(loai) && /bay/.test(t)) ? 1 : 0 }])));
/** Hoá hình ngồi trên mép khung thì chân buông xuống bao nhiêu (phần của bề ngang khung vẽ) */
export const chanBuong = (loai) => ((KT[LINH[loai].g + '7-ngoi'][1] - NGOI) * LINH[loai].ti[7]) / 600;
const NGOI = 250; // mép ngồi nằm ở hàng nào trong ảnh ngồi

// cỡ ảnh gốc (ngang, cao)
const KT = { ...KT_HIEM, 'p6-dung': [425, 507], 'p6-ngu': [459, 394], 'p6-an': [486, 270], 'p6-doc': [510, 464], 'p6-hat': [439, 466], 'p6-vun': [510, 304], 'p6-cay': [594, 745], 'p6-dau': [366, 825], 'k6-dung': [451, 485], 'k6-ngu': [485, 244], 'k6-an': [486, 304], 'k6-doc': [508, 487], 'k6-hat': [459, 471], 'k6-vun': [494, 424], 'k6-nam': [890, 568], 'k6-may': [978, 378],
  'p1-an': [369, 292], 'p1-doc': [387, 371], 'p1-dung': [319, 375], 'p1-hat': [326, 353], 'p1-ngu': [326, 317], 'p1-vui': [327, 366], 'p2-an': [531, 283], 'p2-c1': [428, 346], 'p2-c2': [427, 312], 'p2-c3': [422, 194], 'p2-c4': [435, 307], 'p2-doc': [558, 362], 'p2-dung': [362, 386], 'p2-hat': [503, 366], 'p2-ngu': [369, 311], 'p2-vun': [518, 321], 'p3-an': [527, 230], 'p3-c1': [445, 328], 'p3-c2': [445, 283], 'p3-c3': [448, 203], 'p3-c4': [452, 303], 'p3-doc': [527, 383], 'p3-dung': [343, 366], 'p3-hat': [505, 362], 'p3-ngu': [316, 294], 'p3-vun': [508, 293], 'p4-an': [552, 254], 'p4-c1': [463, 338], 'p4-c2': [461, 302], 'p4-c3': [464, 192], 'p4-c4': [467, 298], 'p4-doc': [566, 355], 'p4-dung': [345, 397], 'p4-hat': [504, 355], 'p4-ngu': [379, 298], 'p4-vun': [556, 253], 'p5-an': [573, 284], 'p5-c1': [450, 304], 'p5-c2': [449, 294], 'p5-c3': [452, 195], 'p5-c4': [450, 294], 'p5-doc': [603, 368], 'p5-dung': [383, 363], 'p5-hat': [533, 359], 'p5-ngu': [371, 307], 'p5-vun': [598, 283], 'p7-chao': [254, 387], 'p7-doc': [362, 363], 'p7-dung': [253, 385], 'p7-luot': [399, 369], 'p7-ngoi': [274, 374], 'p7-ngu': [433, 328], 'k1-an': [330, 298], 'k1-doc': [378, 360], 'k1-dung': [292, 366], 'k1-hat': [292, 362], 'k1-ngu': [293, 299], 'k1-vui': [293, 367], 'k2-an': [460, 301], 'k2-b1': [361, 351], 'k2-b2': [371, 345], 'k2-di1': [341, 355], 'k2-di2': [420, 331], 'k2-doc': [491, 371], 'k2-dung': [253, 370], 'k2-hat': [408, 353], 'k2-ngu': [372, 210], 'k2-vun': [462, 315], 'k3-an': [469, 275], 'k3-b1': [400, 375], 'k3-b2': [405, 376], 'k3-di1': [430, 372], 'k3-di2': [477, 356], 'k3-doc': [543, 375], 'k3-dung': [353, 388], 'k3-hat': [391, 387], 'k3-ngu': [420, 187], 'k3-vun': [464, 352], 'k4-an': [471, 264], 'k4-b1': [399, 375], 'k4-b2': [405, 375], 'k4-di1': [430, 371], 'k4-di2': [477, 355], 'k4-doc': [517, 393], 'k4-dung': [352, 387], 'k4-hat': [422, 377], 'k4-ngu': [419, 186], 'k4-vun': [463, 358], 'k5-an': [483, 254], 'k5-b1': [400, 377], 'k5-b2': [406, 378], 'k5-di1': [442, 355], 'k5-di2': [463, 352], 'k5-doc': [522, 391], 'k5-dung': [377, 382], 'k5-hat': [418, 366], 'k5-ngu': [425, 194], 'k5-vun': [459, 344], 'k7-chao': [196, 397], 'k7-doc': [353, 366], 'k7-dung': [233, 393], 'k7-luot': [244, 388], 'k7-ngoi': [267, 382], 'k7-ngu': [361, 345] };
// ở bậc 1 đến 5: thân trong hình làm việc lệch bao nhiêu so với hình đứng, để đổi động tác mà thân không nhảy chỗ
const LECH = { ...LECH_HIEM, 'p1-an': -1, 'p1-doc': 1, 'p1-hat': 1, 'p1-ngu': 7, 'p1-vui': 0, 'k1-vui': 1, 'k1-an': 0, 'k1-doc': 7, 'k1-hat': 0, 'k1-ngu': 0, 'p2-an': 35, 'p2-doc': 21, 'p2-hat': 39, 'p2-vun': 47, 'p3-an': 52, 'p3-doc': 26, 'p3-hat': 44, 'p3-vun': 77, 'p4-an': 99, 'p4-doc': 59, 'p4-hat': 97, 'p4-vun': 90, 'p5-an': 122, 'p5-doc': 40, 'p5-hat': 67, 'p5-vun': 122, 'k2-an': 86, 'k2-doc': 73, 'k2-hat': 129, 'k2-vun': 92, 'k3-an': 21, 'k3-doc': 13, 'k3-hat': 25, 'k3-vun': 27, 'k4-an': 36, 'k4-doc': 28, 'k4-hat': 51, 'k4-vun': 39, 'k5-an': 11, 'k5-doc': 11, 'k5-hat': 14, 'k5-vun': 11 };

// canvas trung gian dùng chung: A ghép hình, B uốn theo cột
const lop = () => document.createElement('canvas').getContext('2d'); let A, B;
function don(c, W, H, k) { if (c.canvas.width !== Math.ceil(W * k) || c.canvas.height !== Math.ceil(H * k)) { c.canvas.width = Math.ceil(W * k); c.canvas.height = Math.ceil(H * k); } c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); }
/** ds = các lớp [hàm vẽ vào ngữ cảnh]; cot(x) = độ nâng của từng cột, hang(y) = độ lệch của từng hàng, neo = mặt đất: cột chỉ co giãn từ đó lên nên chân đứng yên, dan = co giãn theo chiều cao quanh mặt đất */
function uonLop(c, W, H, k, DAT, [x1, y1, x2, y2], ve, { cot, hang, dan = 1, neo = 0 } = {}) {
  if (!A) { A = lop(); B = lop(); } don(A, W, H, k); ve(A); A.globalAlpha = 1; let N = A;
  x1 = Math.max(0, Math.floor(x1 - 4)); x2 = Math.min(W, Math.ceil(x2 + 4)); y1 = Math.max(0, Math.floor(y1 - 4)); y2 = Math.min(H, Math.ceil(y2 + 4));
  if (cot) { don(B, W, H, k); const b = Math.max(1, Math.round(1.5 * k)) / k; for (let x = Math.round(x1 * k) / k; x < x2; x += b) { if (neo) { const d = cot(x) * 1.7; B.drawImage(A.canvas, x * k, 0, b * k, neo * k, x, d, b, neo - d); } else B.drawImage(A.canvas, x * k, 0, b * k, H * k, x, cot(x), b, H); } N = B; y1 = Math.max(0, y1 - 24); y2 = Math.min(H, y2 + 24); }
  if (!hang && dan === 1) { c.drawImage(N.canvas, 0, 0, W, H); return; }
  for (let y = y1; y < y2; y += 2) { const cao = Math.min(2 + 0.7 / k, H - y); c.drawImage(N.canvas, x1 * k, y * k, (x2 - x1) * k, cao * k, x1 + (hang ? hang(y) : 0), DAT - (DAT - y) * dan, x2 - x1, cao * dan); }
}

// Đập cánh: [hình, lệch x, lệch y] so với nhịp đầu, thân các nhịp trùng khít nhau. Giữa hai nhịp thì co giãn riêng phần cánh cho liền mạch
// x: cột bắt đầu, hết phần cánh co giãn; dau, tach: vùng mào đầu nằm trước cánh xa và hàng chia đôi; duoi: cột bắt đầu cánh cụp xuống; lung, vai: hàng sống lưng
const CANH = {
  2: { ds: [['c1', 0, 0, 236, 428, 346], ['c2', 0, -34, 202, 427, 312], ['c3', 0, -152, 84, 422, 194], ['c4', -3, -163, 22, 435, 307]], lung: 238, vai: 247, x: [49, 90, 335, 355], tach: 150, dau: [333, 362], duoi: [185, 205], cx: 274, cy: 260 },
  3: { ds: [['c1', 0, 0, 223, 445, 328], ['c2', 1, -46, 177, 445, 283], ['c3', 0, -125, 98, 448, 203], ['c4', 0, -148, 22, 452, 303]], lung: 225, vai: 234, x: [51, 93, 335, 360], tach: 143, dau: [330, 366], duoi: [200, 225], cx: 285, cy: 246 },
  4: { ds: [['c1', 0, 0, 226, 463, 338], ['c2', 0, -35, 191, 461, 302], ['c3', 0, -145, 81, 464, 192], ['c4', -1, -160, 22, 467, 298]], lung: 228, vai: 237, x: [53, 97, 362, 384], tach: 143, dau: [360, 388], duoi: [205, 228], cx: 296, cy: 253 },
  5: { ds: [['c1', 0, 0, 198, 450, 304], ['c2', 1, -9, 189, 449, 294], ['c3', 1, -109, 89, 452, 195], ['c4', -1, -119, 20, 450, 294]], lung: 200, vai: 208, x: [52, 95, 372, 390], tach: 110, dau: [370, 394], duoi: [212, 235], cx: 288, cy: 228 },
  6: { ds: [['c1', 0, 0, 313, 524, 477], ['c2', 1, -42, 271, 528, 437], ['c3', -1, -206, 105, 540, 269], ['c4', -3, -207, 30, 523, 385]], lung: 318, vai: 330, x: [60, 110, 405, 428], tach: 204, dau: [400, 455], duoi: [205, 245], cx: 335, cy: 357 },
}, VONG = [0, 1, 2, 3, 2, 1];
function veCanh(c, lay, k, g, { lung: LUNG, vai: VAI, x: [x1, x2, x3, x4], tach, dau: [d1, d2], duoi: [e1, e2] }, [n, dx, dy, , iw, ih], mo, x0, y0, s, kt, kd) {
  const im = lay(g + n, iw * s * k), r = im.width / iw, b = Math.max(1, Math.round(im.width / 260)); c.globalAlpha = mo; // r: điểm ảnh của hình đã thu trên mỗi đơn vị ảnh gốc
  const manh = (x, a, z, d, e) => { if (z > a) c.drawImage(im, x, a * r, b, (z - a) * r, x0 + (x / r - dx) * s, y0 + d * s, (b / r) * s + 0.25, (e - d) * s); };
  for (let x = 0; x < im.width; x += b) {
    const X = x / r - dx, t = 1 + (kt - 1) * mem(x1, x2, X) * (1 - mem(x3, x4, X)), d = 1 + (kd - 1) * mem(e1, e2, X), a = Math.max(0, LUNG + dy), z = Math.min(ih, VAI + dy);
    if (X > d1 && X < d2 && kt !== 1) { const q = Math.max(0, Math.min(a, tach + dy)); manh(x, 0, q, LUNG - a * kt, LUNG - a * kt + q * kt); manh(x, q, a, q - dy, LUNG); } else manh(x, 0, a, LUNG - a * t, LUNG);
    manh(x, a, z, a - dy, z - dy); if (ih > z) manh(x, z, ih, z - dy, z - dy + (ih - z) * d);
  }
  c.globalAlpha = 1;
}
/** (x, y) = giữa thân */
function bay(c, lay, k, W, H, DAT, t, x, y, s, mo = 1, bac = 6, g = 'p') {
  const C = (g === 's' ? CANH_HAC : CANH)[bac], [, , , , rw, rh] = C.ds[0], f = (((t / 0.86) % 1) + 1) % 1 * 6, i = Math.floor(f), q = f - i, a = C.ds[VONG[i]], b = C.ds[VONG[(i + 1) % 6]], m = em((q - 0.38) / 0.24), h = a[3] + (b[3] - a[3]) * q;
  const x0 = x - C.cx * s, y0 = y - C.cy * s + S((t / 0.86) * 6.283 + 0.6) * 9 * s, ve = (o, n, al) => veCanh(n, lay, k, `${g}${bac}-`, C, o, al, x0, y0, s, o[0] === 'c4' ? 1 : h / o[3], o[0] !== 'c4' ? 1 : o === b ? 0.3 + 0.7 * em(q) : 1 - 0.7 * em(q));
  c.save(); c.globalAlpha = mo; uonLop(c, W, H, k, DAT, [x0 - 8, 0, x0 + (rw + 21) * s, H], (n) => { if (m < 1) ve(a, n, 1); if (m > 0) ve(b, n, m); }, { cot: (X) => { const u = (X - x0) / ((rw + 16) * s); return u < 0.5 ? 20 * s * ((0.5 - u) / 0.5) ** 1.5 * S(t * 3.4 - (0.5 - u) * 4) : 0; } });
  c.restore(); return { x0, y0, w: rw * s, ch: rh * s };
}
// Nước kiệu: bốn dáng chân, thân trùng nhau
const CHAN = {
  2: [['di1', -18, 1, 341, 355], ['di2', 38, -1, 420, 331], ['b1', 0, 0, 361, 351], ['b2', 11, -1, 371, 345]],
  3: [['di1', 31, 1, 430, 372], ['di2', 60, 0, 477, 356], ['b1', 0, 0, 400, 375], ['b2', 6, 1, 405, 376]],
  4: [['di1', 31, 0, 430, 371], ['di2', 61, 0, 477, 355], ['b1', 0, 0, 399, 375], ['b2', 7, 1, 405, 375]],
  5: [['di1', 41, -1, 442, 355], ['di2', 50, -6, 463, 352], ['b1', 0, 0, 400, 377], ['b2', 6, 1, 406, 378]],
  6: [['di1', 2, -2, 459, 468], ['di2', 6, -8, 483, 460], ['b1', 1, 0, 452, 480], ['b2', 2, -1, 459, 484]],
}, TAM = { 2: [180, 352], 3: [200, 376], 4: [200, 376], 5: [200, 378], 6: [228, 485] }; // giữa thân theo bề ngang, bề cao từ sừng tới móng

const anhVao = (c, lay, k, ten, mo, x, y, s, iw, ih) => { if (mo <= 0) return; c.globalAlpha = mo; c.drawImage(lay(ten, iw * s * k), x, y, iw * s, ih * s); c.globalAlpha = 1; };
/** Thú Hiếm phi: thu chân dưới đất rồi duỗi dài ở trên không. Mỗi dáng co giãn dần về bề dài của dáng kia trước khi đổi nên thân không giật, đuôi đuổi theo sau một nhịp */
const NHIP_PHI = { g: 0.66, c: 0.54, h: 0.6 };
function phi(c, lay, k, W, H, DAT, g, t, X, s) {
  const p = (t / NHIP_PHI[g[0]]) % 1, e = 0.5 - 0.5 * Math.cos(p * 6.283), [w1, h1] = KT[g + 'ch1'], [w2, h2] = KT[g + 'ch2'], w = (w1 + (w2 - w1) * e) * s, m = mem(0.4, 0.6, e), len = (g[0] === 'h' ? 26 : 17) * s * e, day = DAT - len, x0 = X - w / 2, ch = Math.max(h1, h2) * s;
  const ve = (n, ten, mo, iw, ih) => { if (mo <= 0) return; n.globalAlpha = mo; n.drawImage(lay(ten, iw * s * k), x0, day - ih * s, w, ih * s); n.globalAlpha = 1; };
  c.save(); c.translate(X, day); c.rotate(-0.055 * S(p * 6.283)); c.translate(-X, -day);
  uonLop(c, W, H, k, day, [x0, day - ch, x0 + w, day], (n) => { ve(n, g + 'ch1', Math.min(1, 2 * (1 - m)), w1, h1); ve(n, g + 'ch2', Math.min(1, 2 * m), w2, h2); }, { cot: (x) => { const u = (x - x0) / w; return u < 0.3 ? 12 * s * ((0.3 - u) / 0.3) ** 1.5 * S(p * 6.283 - 0.9 - (0.3 - u) * 4) : 0; } });
  c.restore(); return { x0, y0: day - ch, w, ch };
}
/** Một dáng đứng yên: thở, đuôi phe phẩy, đầu gật theo việc */
function dang(c, lay, k, W, H, DAT, ten, act, t, cx, day, s, mo = 1) {
  const [iw, ih] = KT[ten], w = iw * s, h = ih * s, x0 = ten in LECH ? cx - (KT[ten.slice(0, 3) + 'dung'][0] / 2 + LECH[ten]) * s : cx - w / 2, y0 = day - h, ph = ten[0] === 'p', hiem = /[gchs]/.test(ten[0]), ngu = act === 'ngu', mut = ten === 'p6-dau' ? 0 : ph ? 0.42 : hiem ? (ten[0] === 'c' ? 0.3 : ten[0] === 's' ? 0.36 : 0.22) : 0.34, B0 = ngu || ten === 'p6-dau' ? 0 : (ph ? 11 : 13) * s * (act === 'doi' ? 0.5 : 1);
  const gat = s * (act === 'an' ? 6 * S(t * 6) : act === 'hat' ? 5 * S(t * 3.4) : act === 'doc' ? 3 * S(t * 1.5) : act === 'vun' ? 7 * Math.max(0, S(t * 5)) : act === 'doi' ? 5 + 4 * S(t * 0.9) : ngu || ten === 'p6-dau' ? 0 : 3 * S(t * 1.5) + 1.2 * S(t * 2.6)), vat = act === 'an' || act === 'doc' || act === 'vun'; // vật trước mặt (bát, bàn sách, đống đất) đứng yên
  c.save(); c.globalAlpha = mo;
  uonLop(c, W, H, k, day, [x0, y0, x0 + w, day], (n) => anhVao(n, lay, k, ten, 1, x0, y0, s, iw, ih), {
    neo: hiem && !ngu ? day : 0, dan: 1 + (ngu ? 0.018 * S(t * 1.3) : 0.007 * S(t * 1.8)), cot: B0 || gat ? (X) => { const u = (X - x0) / w; return (u < mut ? B0 * ((mut - u) / mut) ** 1.5 * S(t * 2.1 - (mut - u) * 3) : 0) + (u > 0.58 ? gat * mem(0.58, 0.8, u) * (vat ? 1 - mem(0.84, 0.9, u) : 1) : 0); } : null,
    hang: ten === 'p6-dau' ? (Y) => { const v = (Y - y0) / h; return v > 0.58 ? 15 * s * ((v - 0.58) / 0.42) ** 1.4 * S(t * 1.5 - v * 4) : v < 0.3 ? 3 * s * ((0.3 - v) / 0.3) * S(t * 1.1) : 0; } : null });
  c.restore(); return { x0, y0, w, ch: h };
}
const LA = ['#e8a25a', '#8fae6a', '#e98b6e', '#f0c766'], HOA = ['#fff', '#fbe3e6', '#d9f0e2'], ngau = (i) => { const a = S(i * 127.1) * 43758.5; return a - Math.floor(a); };
function roi(c, t, n, x, y, rx, cao, mo, mau) { // lá hoặc cánh hoa rơi
  for (let i = 0; i < n; i++) { const p = (t * 0.13 + ngau(i + 3)) % 1; c.save(); c.globalAlpha = Math.max(0, mo * Math.min(1, 6 * p, 6 * (1 - p))); c.translate(x + (ngau(i + 20) - 0.5) * 2 * rx + S(t * 1.3 + i * 2) * 18 + p * 26, y + p * cao); c.rotate(S(t * 1.7 + i) * 1.2); c.scale(1, 0.5 + 0.5 * Math.abs(S(t * 1.1 + i))); c.fillStyle = mau[i % mau.length]; c.beginPath(); c.ellipse(0, 0, 7, 3.4, 0, 0, 7); c.fill(); c.restore(); }
}

/** Vẽ một động tác. lay(tên, số điểm ảnh) trả về hình đã thu nhỏ; tu = đã làm động tác này mấy giây */
export function uonLinh(c, lay, ten, act, t, tu, k, W, H, DAT) {
  const loai = LOAI[ten[0]], ph = loai === 'phuong', hiem = !huyenThoai(loai), bac = +ten[1], g = ten.slice(0, 3), ti = LINH[loai].ti[bac], X = W / 2, a = ten.slice(3);
  const tra = (v, dau, them) => ({ ...v, len: 0, dam: 0, W, dau: v.x0 + v.w * dau, ...them });
  if (bac === 1) return tra(trongVo(c, lay, k, W, H, DAT, ten, act, t, ti), 0.62);
  if (bac === 7) return tra(nguoi(c, lay, k, W, H, DAT, ten, t, ti), 0.5);
  if (a === 'bay' && ph) return tra(bay(c, lay, k, W, H, DAT, t, X + 30, DAT - 142, ti, 1, bac), 0.8);
  if (loai === 'hac' && (a === 'bay' || a === 'vo')) { // võ của hạc: nhún mình cất cánh tại chỗ rồi đáp xuống
    const tb = LINH.hac.tb[bac]; if (a === 'bay') return tra(bay(c, lay, k, W, H, DAT, t, X + 20, DAT - 142, tb, 1, bac, 's'), 0.85);
    const p = (t / 3) % 1, m = mem(0.18, 0.22, p) * (1 - mem(0.88, 0.92, p)), n = mem(0.16, 0.4, p) * (1 - mem(0.66, 0.94, p)); let v = null; if (m < 1) v = dang(c, lay, k, W, H, DAT, g + 'dung', 'vo', t, X, DAT, ti, 1 - m); if (m > 0) v = bay(c, lay, k, W, H, DAT, t, X + 10, DAT - 96 - 64 * n, tb, m, bac, 's'); return tra(v, 0.85, { dam: 0 });
  }
  if (hiem && a === 'bay') return tra(phi(c, lay, k, W, H, DAT, g, t, X, ti), 0.85);
  if (hiem && a === 'vot') { const [iw, ih] = KT[g + 'ch2'], x0 = X - (iw / 2) * ti, y = DAT - ih * ti - 32; anhVao(c, lay, k, g + 'ch2', 1, x0, y, ti, iw, ih); return tra({ x0, y0: y, w: iw * ti, ch: ih * ti }, 0.85); }
  if (hiem && a === 'vo') { // nhún mình rồi vồ tới
    const p = (t / 1.6) % 1, g0 = mem(0.08, 0.16, p) * (1 - mem(0.36, 0.44, p)), z = mem(0.36, 0.44, p) * (1 - mem(0.78, 0.9, p)), dx = 26 * (mem(0.34, 0.55, p) - mem(0.74, 1, p)), cao = 34 * S(3.1416 * Math.max(0, Math.min(1, (p - 0.36) / 0.46)));
    const v = dang(c, lay, k, W, H, DAT, g + 'dung', 'vo', t, X, DAT, ti, 1 - Math.min(1, g0 + z)); for (const [n, mo] of [['ch1', g0], ['ch2', z]]) { const [iw, ih] = KT[g + n]; anhVao(c, lay, k, g + n, mo, X - (iw / 2) * ti + dx, DAT - ih * ti - cao, ti, iw, ih); } return tra(z > 0.9 ? { ...v, x0: X - (KT[g + 'ch2'][0] / 2) * ti + dx, w: KT[g + 'ch2'][0] * ti } : v, 0.85, { dam: z > 0.9 ? z : 0 });
  }
  if (a === 'bay') {
    const f = ((t / 0.74) % 1) * 4, i = Math.floor(f), m = em((f - i - 0.7) / 0.3), ds = CHAN[bac], [gx, gy] = TAM[bac], y = DAT - gy * ti - 9 * Math.abs(S((t / 0.74) * 6.283)), x0 = X - gx * ti, ve = (n, [h, dx, dy, iw, ih], mo) => anhVao(n, lay, k, g + h, mo, x0 - dx * ti, y - dy * ti, ti, iw, ih);
    uonLop(c, W, H, k, DAT, [x0 - 70 * ti, 0, x0 + (gx * 2 + 34) * ti, H], (n) => { ve(n, ds[i], 1); ve(n, ds[(i + 1) % 4], m); }, { cot: (x) => { const u = (x - x0) / ((gx * 2 + 24) * ti); return u < 0.36 ? 13 * ti * ((0.36 - u) / 0.36) ** 1.5 * S(t * 3.6 - (0.36 - u) * 3) : 0; } });
    return tra({ x0, y0: y, w: gx * 2 * ti, ch: gy * ti }, 0.85);
  }
  if (a === 'vot') { const [, , , iw, ih] = CHAN[bac][1], x0 = X - (iw / 2) * ti, y = DAT - ih * ti - 32; anhVao(c, lay, k, g + 'di2', 1, x0, y, ti, iw, ih); return tra({ x0, y0: y, w: iw * ti, ch: ih * ti }, 0.85); }
  if (a === 'vo') { // phượng xoè cánh đẩy gió; kỳ lân chồm lên rồi vọt tới
    const p = (t / 1.5) % 1, m = mem(0.34, 0.42, p) * (1 - mem(0.78, 0.88, p)), v = dang(c, lay, k, W, H, DAT, g + 'dung', 'vo', t, X, DAT, ti, ph ? 1 - m : 1 - mem(0.06, 0.12, p) * (1 - mem(0.8, 0.88, p)));
    if (ph) { if (m > 0) dang(c, lay, k, W, H, DAT, g + 'hat', 'hat', t, X + 8, DAT - 8 * m, ti, m); } else { const g0 = mem(0.06, 0.12, p) * (1 - mem(0.38, 0.42, p)), z = mem(0.38, 0.42, p) * (1 - mem(0.8, 0.88, p)), [[, d1, , w1, h1], [, d2, , w2, h2]] = CHAN[bac], gx = TAM[bac][0], l = bac < 6 ? 1 : 0; anhVao(c, lay, k, g + 'di1', g0, X - (gx + d1 * l) * ti - 10, DAT - h1 * ti - 20 * g0, ti, w1, h1); anhVao(c, lay, k, g + 'di2', z, X - (gx + d2 * l) * ti + 22, DAT - h2 * ti - 8 * z, ti, w2, h2); return tra(v, 0.85, { dam: z }); }
    return tra(v, 0.8, { dam: m });
  }
  if (a === 'canh' && ph) return tra(ngoDong(c, lay, k, W, H, DAT, t, tu, ti), 0.7);
  if (a === 'canh') return tra(mayNguSac(c, lay, k, W, H, DAT, t, tu, ti), 0.8);
  return tra(dang(c, lay, k, W, H, DAT, KT[ten] ? ten : g + 'dung', act, t, X, DAT, ti), act === 'ngu' ? (ph ? 0.6 : loai === 'hac' ? 0.45 : 0.8) : 0.8);
}
/** Bậc 1 còn trong vỏ: nhảy tưng tưng, lúc rời đất thì xoè cánh hoặc giơ chân mừng; ăn, đọc, hát, ngủ thì vỏ lắc lư nhẹ */
function trongVo(c, lay, k, W, H, DAT, ten, act, t, ti) {
  const di = /-vui$/.test(ten) && act !== 'vo' && act !== 'vun', dung = /-dung$/.test(ten) || /-vui$/.test(ten), p = (t * (di ? NHAY : act === 'vo' ? 1.1 : 0.42)) % 1, tren = di ? TREN : act === 'vo' ? 0.62 : 0.26, q = p / tren, bay = dung && q < 1, len = bay ? (di ? 42 : 26) * 4 * q * (1 - q) : 0;
  const nen = !dung ? 0 : bay ? 0.05 * (1 - 2 * Math.abs(q - 0.5)) : -0.09 * S(3.14 * Math.min(1, (p - tren) / (di ? 1 - tren : 0.14))); // rướn lên lúc bay, lún xuống lúc chạm đất
  const h = dung ? ten.slice(0, 3) + (di || bay ? 'vui' : 'dung') : ten, [iw, ih] = KT[h], s = ti, w = iw * s, ch = ih * s, day = DAT - len, x0 = W / 2 - (KT[ten.slice(0, 3) + 'dung'][0] / 2 + (LECH[h] || 0)) * s, lac = dung ? 2.5 : act === 'ngu' ? 1.5 : 4;
  uonLop(c, W, H, k, day, [x0, day - ch, x0 + w, day], (n) => anhVao(n, lay, k, h, 1, x0, day - ch, s, iw, ih), { dan: 1 + nen + (act === 'ngu' ? 0.016 * S(t * 1.3) : 0.006 * S(t * 1.8)), hang: (Y) => lac * ((day - Y) / ch) * S(t * (act === 'hat' ? 3 : 1.5)) });
  return { x0, y0: day - ch, w, ch };
}
/** Hoá hình người: đứng, ngồi mép khung buông chân, lướt đi, đọc sách, ngủ, vẫy tay. Tóc và vạt áo bay, người giữ thẳng */
function nguoi(c, lay, k, W, H, DAT, ten, t, ti) {
  const a = ten.slice(3), [iw, ih] = KT[ten], w = iw * ti, ch = ih * ti, luot = a === 'luot', ngoi = a === 'ngoi', day = DAT - (luot ? 20 + 6 * S(t * 2.2) : 0), x0 = W / 2 - w / 2, y0 = day - ch;
  uonLop(c, W, H, k, day, [x0, y0, x0 + w, day], (n) => anhVao(n, lay, k, ten, 1, x0, y0, ti, iw, ih), {
    dan: 1 + (luot ? 0 : a === 'ngu' ? 0.012 * S(t * 1.3) : 0.005 * S(t * 1.7)), cot: luot ? (X) => { const u = (X - x0) / w; return u < 0.55 ? 15 * ti * ((0.55 - u) / 0.55) ** 1.4 * S(t * 3.2 - (0.55 - u) * 4) : 0; } : null,
    hang: (Y) => { const v = (Y - y0) / ch, m = NGOI / ih; return ngoi ? (v > m ? 9 * ti * ((v - m) / (1 - m)) ** 1.5 * S(t * 1.9) : 1.5 * (1 - v / m) * S(t * 0.9)) : luot ? 3 * S(t * 1.6 + v * 3) : (a === 'chao' ? 4 : 2) * (1 - v) * S(t * (a === 'chao' ? 3.2 : 1)) + (a === 'dung' || a === 'chao' ? 2.4 * S(3.14 * em((v - 0.5) / 0.5)) * S(t * 1.6 + v * 5) : 0); } });
  return { x0, y0, w, ch };
}
function ngoDong(c, lay, k, W, H, DAT, t, tu, ti) {
  const X = W / 2, s = 0.66, goc = X - 50, moc = em((tu - 0.15) / 1.5), sd = ti / 1.08, dx = goc + 92, dy = DAT - 226; // dx, dy: chỗ bám trên cành
  const g = c.createRadialGradient(goc, DAT - 250, 10, goc, DAT - 250, 270); g.addColorStop(0, 'rgba(255,214,120,.5)'); g.addColorStop(1, 'rgba(255,214,120,0)'); c.globalAlpha = moc; c.fillStyle = g; c.fillRect(0, 0, W, H);
  const z = s * (0.35 + 0.65 * moc), w = 594 * z, h = 745 * z; c.globalAlpha = em((tu - 0.15) / 0.8); // cây lớn dần rồi đung đưa nhẹ
  const im = lay('p6-cay', 594 * s * k), b = im.height / (h / 3); for (let y = 0; y < im.height; y += b) { const v = y / im.height, cao = Math.min(b * 1.25, im.height - y); c.drawImage(im, 0, y, im.width, cao, goc - w / 2 + 4 * (1 - v) ** 1.4 * S(t * 1.1 + v * 2), DAT - h + v * h, w, (cao / im.height) * h); }
  c.globalAlpha = 1; const q = (tu - 1.5) / 1.15, dau = em((q - 0.92) / 0.14);
  const than = [X + 0.18 * 426 * ti, DAT - 0.45 * 507 * ti], toi = [dx - 0.09 * 366 * sd, dy - 0.185 * 825 * sd - 6];
  if (q < 0.12) dang(c, lay, k, W, H, DAT, 'p6-dung', 'vui', t, X, DAT, ti, 1 - em(q / 0.12));
  if (q > 0 && dau < 1) { const e = em(q); bay(c, lay, k, W, H, DAT, t, than[0] + (toi[0] - than[0]) * e - 46 * S(e * 3.14), than[1] + (toi[1] - than[1]) * e, ti, em(q / 0.12) * (1 - em((dau - 0.4) / 0.6))); }
  if (dau > 0) dang(c, lay, k, W, H, DAT, 'p6-dau', 'vui', t, dx - 0.19 * 366 * sd, dy + 0.395 * 825 * sd - 12 * (1 - dau), sd, em(dau / 0.6));
  roi(c, t, 9, goc + 10, DAT - 430, 190, 400, em((tu - 1) / 1.2), LA);
  return { x0: dx - 120, y0: dy - 284, w: 208, ch: 284 };
}
function mayNguSac(c, lay, k, W, H, DAT, t, tu, ti) {
  const X = W / 2, r = ti / 0.92, nang = (88 + 5 * S(t * 1.2)) * em((tu - 0.3) / 1.5), hien = em((tu - 0.5) / 1), s = 0.72 * r * (0.55 + 0.45 * hien), day = DAT - nang, w = 978 * s, h = 378 * s, m = em((tu - 1.5) / 0.4);
  if (hien > 0) { c.save(); c.globalAlpha = hien; const im = lay('k6-may', 978 * 0.72 * r * k), b = Math.max(1, im.width / 180); for (let x = 0; x < im.width; x += b) { const u = x / im.width; c.drawImage(im, x, 0, b, im.height, X - w / 2 + u * w, day + 17 - 0.45 * h + 4 * S(t * 1.1 + u * 6), (b / im.width) * w + 0.4, h); } c.restore(); }
  let v = null; if (m < 1) v = dang(c, lay, k, W, H, DAT, 'k6-dung', 'vui', t, X, day, ti, 1 - em((m - 0.3) / 0.7));
  if (m > 0) v = dang(c, lay, k, W, H, DAT, 'k6-nam', 'vui', t, X - 6, day + 6, 0.57 * r, em(m / 0.7));
  roi(c, t, 9, X, DAT - 380, 240, 350, hien, HOA); return v;
}
