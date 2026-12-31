// Lai giống: mua chữ (bộ thủ và mảnh chữ), ghép thành một từ cây cỏ có trong kho. Luật và giá theo đề cương mục 7.1.
// ban: tiền mỗi lần thu (dưa hấu bán 60, cây lai luôn từ 1,5 lần trở lên), lua: thu được mấy lần, gio: giờ chờ mỗi lần
// roi: tỉ lệ rơi mảnh chữ của hạng này mỗi lần hái; nguon: hái cây hạng nào thì rơi
export const TI_LE = 0.8;
export const HANG = {
  thuong: { ten: 'Thường', ban: 90, lua: 6, gio: 72, roi: 0.2, nguon: 'mua', tu: 'rau củ mua sẵn' },
  hiem: { ten: 'Hiếm', ban: 150, lua: 8, gio: 96, roi: 0.15, nguon: 'thuong', tu: 'cây lai hạng Thường' },
  quy: { ten: 'Quý', ban: 240, lua: 10, gio: 120, roi: 0.1, nguon: 'hiem', tu: 'cây lai hạng Hiếm' },
  than: { ten: 'Thần', ban: 420, lua: 12, gio: 168, roi: 0.05, nguon: 'quy', tu: 'cây lai hạng Quý' },
};
// mỗi chữ trong tên cây tách làm hai phần: nho 葡萄 = 艹匍 + 艹匋
const C = (k, h, p, v, tach, hang, ban = HANG[hang].ban) => ({ k, h, p, v, tach, hang, lai: true, ban, lua: HANG[hang].lua, gio: HANG[hang].gio, tuoi: 1, gia: 0 });
export const CAY_LAI = [
  C('cao', '草', 'cǎo', 'cỏ', ['艹早'], 'thuong'), C('hua', '花', 'huā', 'hoa', ['艹化'], 'thuong'), C('cai', '菜', 'cài', 'rau', ['艹采'], 'thuong'),
  C('li', '李', 'lǐ', 'mận', ['木子'], 'hiem'), C('tao', '桃', 'táo', 'đào', ['木兆'], 'hiem'), C('mei', '梅', 'méi', 'mơ', ['木每'], 'hiem'), C('cheng', '橙', 'chéng', 'cam', ['木登'], 'hiem'),
  C('pingguo', '苹果', 'píngguǒ', 'táo tây', ['艹平', '田木'], 'hiem', 165), C('xiangjiao', '香蕉', 'xiāngjiāo', 'chuối', ['禾日', '艹焦'], 'hiem', 165), C('putao', '葡萄', 'pútáo', 'nho', ['艹匍', '艹匋'], 'hiem', 210),
  C('song', '松', 'sōng', 'thông', ['木公'], 'quy'), C('liu', '柳', 'liǔ', 'liễu', ['木卯'], 'quy'), C('gui', '桂', 'guì', 'quế', ['木圭'], 'quy'), C('mian', '棉', 'mián', 'bông', ['木帛'], 'quy'), C('dao', '稻', 'dào', 'lúa', ['禾舀'], 'quy'),
  C('feng', '枫', 'fēng', 'phong', ['木风'], 'than'), C('lian', '莲', 'lián', 'sen', ['艹连'], 'than'),
];
/** Tiệm chỉ bán bộ thủ. Mỗi lần ghép tốn công ghép cộng tiền bộ thủ, ghép sai cũng mất */
export const BO = { 艹: 'bộ thảo', 木: 'bộ mộc', 禾: 'bộ hoà', 田: 'bộ điền', 日: 'bộ nhật', 月: 'bộ nguyệt', 女: 'bộ nữ' }, GIA_BO = 10, CONG = 10;
export const giaGhep = (o) => (o.some(Boolean) ? CONG + GIA_BO * o.filter((z) => BO[z]).length : 0);
/** Mảnh chữ theo hạng: chỉ rơi ra khi hái cây hạng thấp hơn một bậc */
export const MANH = Object.fromEntries(Object.keys(HANG).map((h) => [h, [...new Set(CAY_LAI.filter((c) => c.hang === h).flatMap((c) => [...c.tach.join('')]))].filter((z) => !BO[z])]));
/** Hái cây c thì rơi mảnh gì, '' là không rơi */
export function roiManh(c) { const h = Object.keys(HANG).find((x) => HANG[x].nguon === (c.lai ? c.hang : 'mua')); return h && Math.random() < HANG[h].roi ? MANH[h][Math.floor(Math.random() * MANH[h].length)] : ''; }
// chữ có thật nhưng không phải cây trong kho: ghép ra thì được biết chữ, mất xu nhưng giữ lại mảnh
const CHU = [['日月', '明', 'míng', 'sáng'], ['女子', '好', 'hǎo', 'tốt'], ['木木', '林', 'lín', 'rừng'], ['禾日', '香', 'xiāng', 'thơm'], ['田木', '果', 'guǒ', 'quả'], ['艹平', '苹', 'píng', 'chữ đầu của 苹果 táo tây'], ['艹焦', '蕉', 'jiāo', 'chữ sau của 香蕉 chuối'], ['艹匍', '葡', 'pú', 'chữ đầu của 葡萄 nho'], ['艹匋', '萄', 'táo', 'chữ sau của 葡萄 nho'],
  ['禾子', '季', 'jì', 'mùa'], ['艹田', '苗', 'miáo', 'mầm cây'], ['艹每', '莓', 'méi', 'quả dâu, trong 草莓'], ['女兆', '姚', 'yáo', 'họ Diêu'], ['女圭', '娃', 'wá', 'em bé'], ['田月', '胃', 'wèi', 'dạ dày']];
const cung = (t, a, b) => (t[0] === a && t[1] === b) || (t[0] === b && t[1] === a);
/** Hai mảnh ghép thành chữ gì, [chữ, pinyin, nghĩa], hoặc null */
function motChu(a, b) { const c = CAY_LAI.find((x) => x.tach.length === 1 && cung(x.tach[0], a, b)); if (c) return [c.h, c.p, c.v]; const d = CHU.find((x) => cung(x[0], a, b)); return d ? d.slice(1) : null; }
/** Ghép tự do. o = [a, b, c, d], hai ô đầu là chữ thứ nhất, hai ô sau (có thể trống) là chữ thứ hai.
 *  Trả về { loai: 'thieu' | 'khong' | 'chu' | 'cay', cay, chu: [[chữ, pinyin, nghĩa]…] } */
export function ghep(o) {
  const cap = [o.slice(0, 2), o.slice(2, 4)].filter((x) => x[0] || x[1]);
  if (!cap.length || cap.some((x) => !x[0] || !x[1])) return { loai: 'thieu', chu: [] };
  const cay = CAY_LAI.find((c) => c.tach.length === cap.length && c.tach.every((t, i) => cung(t, ...cap[i]))), chu = cap.map((x) => motChu(...x));
  return cay ? { loai: 'cay', cay, chu } : { loai: chu.every(Boolean) ? 'chu' : 'khong', chu: chu.filter(Boolean) };
}
