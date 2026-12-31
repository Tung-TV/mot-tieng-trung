// Khung cảnh nông trại: nền vẽ sẵn (canh/ngang.jpg cho máy tính, canh/doc.jpg cho điện thoại, cùng một bố cục), ruộng và cây là ảnh rời đặt lên trên.
import { CAY_LAI } from './lai.js';
const URLS = import.meta.glob('./canh/*.{webp,jpg}', { eager: true, query: '?url', import: 'default' });
export const tranh = (k) => URLS[`./canh/${k}.webp`] || URLS[`./canh/${k}.jpg`] || '';

// w, h: khung toạ độ; luoi: tâm ô đầu tiên; a, b: bước lưới; o: bề ngang một ô; thu: [x, đáy, bề ngang] của bảng thú cưng; loi: các điểm trên lối đá và đoạn nối, thú cưng đi dạo theo đó; toc: tốc độ nhảy, bay; xa: khoảng cao thấp để tính xa gần
export const BO_CUC = {
  ngang: { nen: 'ngang', w: 1100, h: 619, luoi: [288, 332], a: 99, b: 54.5, o: 191, thu: [800, 608, 12], ao: [880, 262, 1], toc: [0.05, 0.085], xa: [230, 580], cay: [[70, 188, 88, 78], [358, 110, 64, 61], [615, 88, 64, 80], [821, 94, 85, 61]],
    ho: [[760, 296], [808, 262], [872, 246], [930, 262], [938, 300], [868, 314]],
    loi: { nha: 7, diem: [[221, 225], [327, 264], [458, 285], [532, 286], [583, 237], [602, 336], [667, 372], [696, 405], [818, 409], [937, 432], [606, 468], [524, 524], [434, 585]], noi: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7], [7, 8], [8, 9], [7, 10], [10, 11], [11, 12]] } },
  doc: { nen: 'doc', w: 600, h: 1067, luoi: [198, 490], a: 74, b: 41, o: 143, thu: [388, 1048, 21], ao: [478, 398, 0.9], toc: [0.08, 0.13], xa: [350, 850], cay: [[46, 295, 63, 62], [149, 244, 49, 52], [347, 213, 44, 62], [456, 216, 57, 51]],
    ho: [[404, 408], [440, 382], [500, 374], [548, 396], [536, 428], [462, 436]],
    loi: { nha: 9, diem: [[119, 353], [187, 379], [270, 393], [319, 349], [306, 435], [357, 478], [421, 516], [467, 583], [456, 639], [440, 698], [524, 737], [341, 750], [238, 798], [151, 845]], noi: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [9, 11], [11, 12], [12, 13]] } },
};
export const viTri = (b, i) => { const c = i % 3, r = Math.floor(i / 3); return [b.luoi[0] + (c - r) * b.a, b.luoi[1] + (c + r) * b.b, c + r]; };

const CO = { // cỡ ảnh gốc, để đặt gốc cây đúng chỗ
  hat: [173, 78], mam: [112, 107], baicai2: [161, 144], huluobo2: [149, 161], yumi2: [158, 169], xigua2: [228, 144],
  baicai3: [232, 198], huluobo3: [181, 225], yumi3: [151, 252], xigua3: [249, 211],
  cao3: [174, 157], hua3: [172, 152], cai3: [164, 149], li3: [173, 187], tao3: [174, 191], mei3: [169, 190], cheng3: [171, 194], pingguo3: [175, 194], xiangjiao3: [182, 195], putao3: [163, 193], song3: [144, 200], liu3: [175, 196], gui3: [169, 195], mian3: [163, 186], dao3: [170, 184], feng3: [188, 197], lian3: [196, 125], cayto2: [129, 183],
};
const laLai = (k) => CAY_LAI.some((c) => c.k === k);
export const tenCay = (k, buoc) => (buoc === 0 ? 'hat' : buoc === 1 ? 'mam' : buoc === 2 && laLai(k) ? 'cayto2' : k + (buoc === 2 ? 2 : 3));
const CHO = [[0, -26], [-45, 0], [45, 0], [0, 27]]; // bốn khóm trong ô, xa vẽ trước
/** Ô đất nghiêng tâm (0,0), kèm cây nếu có. buoc 0 = mới gieo, 1 = mầm, 2 = cây non, 3 = chín */
export function oHinh(uot, k, buoc) {
  let o = `<image class="dat" href="${tranh(uot ? 'dat-uot' : 'dat-kho')}" x="-102" y="-59" width="204" height="121"/>`;
  if (!k) return o;
  const ten = tenCay(k, buoc), [w, h] = CO[ten], lon = buoc > 1 && laLai(k), s = lon ? Math.min(0.62, 118 / h) : buoc === 0 ? 0.3 : buoc === 1 ? 0.42 : 0.33; // cây lai to, mỗi ô một cây
  (lon ? [[0, 22]] : CHO).forEach(([x, y], i) => { o += `<g transform="translate(${x} ${y + 9})"><image class="${buoc === 3 ? 'nhun' : buoc ? 'dua' : ''}" style="animation-delay:${-i * 0.45}s" href="${tranh(ten)}" x="${(-w * s) / 2}" y="${-h * s}" width="${w * s}" height="${h * s}"/></g>`; });
  if (buoc === 3) o += [[-48, -34], [30, -56], [54, -12], [-10, 14]].map(([x, y], i) => `<path class="lap" style="animation-delay:${-i * 0.6}s" d="M${x} ${y - 10}l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#fffbd0"/>`).join('');
  return o;
}
/** Lớp cử động trên nền: cánh đào rơi, nước ao lấp lánh */
export function cuDong(b) {
  let o = ''; const [ax, ay, s] = b.ao;
  for (let i = 0; i < 12; i++) o += `<path class="canh-dao" style="animation-delay:${(-i * 1.7).toFixed(1)}s;animation-duration:${11 + (i % 4) * 2}s" d="M0 0C-5-6-2-11 3-10 8-8 7-2 0 0Z" fill="${i % 2 ? '#f7b9b4' : '#fbd3cd'}" transform="translate(${((i * 97) % 100) / 100 * b.w} ${b.h * 0.12 + ((i * 53) % 40)})"/>`.replace(/<path class="canh-dao" style="([^"]*)"([^>]*) transform="([^"]*)"\/>/, '<g transform="$3"><path class="canh-dao" style="$1"$2/></g>');
  [[-70, 6], [-20, 34], [36, 14], [74, 38], [-44, -16], [12, -8]].forEach(([x, y], i) => { o += `<path class="lap" style="animation-delay:${-i * 0.5}s" d="M${ax + x * s} ${ay + y * s - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#fff" opacity=".9"/>`; });
  return o;
}

const vong = (n) => Array.from({ length: n }, (_, i) => [i, (i + 1) % n]), nhoLoi = new Map();
/** Lối đi của thú cưng theo việc: dao = dọc lối đá, vuon = quanh bờ ruộng, boi = trong ao */
export function loiDi(b, viec) {
  if (viec === 'dao') return b.loi;
  const k = b.nen + viec; if (nhoLoi.has(k)) return nhoLoi.get(k);
  const diem = viec === 'boi' ? b.ho : [[-0.6, -0.6], [0.5, -0.6], [1.5, -0.6], [2.6, -0.6], [2.6, 0.5], [2.6, 1.6], [1.5, 1.6], [0.5, 1.6], [-0.6, 1.6], [-0.6, 0.5]].map(([c, r]) => [b.luoi[0] + (c - r) * b.a, b.luoi[1] + (c + r) * b.b]);
  const o = { diem, noi: vong(diem.length), nha: viec === 'boi' ? 0 : 6 }; nhoLoi.set(k, o); return o;
}
