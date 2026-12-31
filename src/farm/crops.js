import { CAY_LAI } from './lai.js';
// Kho cây của nông trại: từ vựng cây cỏ có hình. gia: tiền hạt, ban: tiền bán, tuoi: số lần tưới (mỗi lần trả lời đúng 1 câu), gio: số giờ chờ giữa hai lần
export const CROPS = [
  { k: 'baicai', h: '白菜', p: 'báicài', v: 'cải thảo', gia: 5, ban: 8, tuoi: 1, gio: 2 },
  { k: 'huluobo', h: '胡萝卜', p: 'húluóbo', v: 'cà rốt', gia: 10, ban: 18, tuoi: 2, gio: 4 },
  { k: 'yumi', h: '玉米', p: 'yùmǐ', v: 'ngô', gia: 18, ban: 34, tuoi: 3, gio: 5 },
  { k: 'xigua', h: '西瓜', p: 'xīguā', v: 'dưa hấu', gia: 30, ban: 60, tuoi: 4, gio: 6 },
];
export const cropOf = (k) => CROPS.find((c) => c.k === k) || CAY_LAI.find((c) => c.k === k);
// thêm từ để làm đáp án nhiễu và câu hỏi ôn
export const WORDS = [...CROPS, ...CAY_LAI, ['草莓', 'cǎoméi', 'dâu tây'], ['土豆', 'tǔdòu', 'khoai tây'], ['米饭', 'mǐfàn', 'cơm'], ['树', 'shù', 'cái cây'], ['水', 'shuǐ', 'nước'], ['种子', 'zhǒngzi', 'hạt giống']].map((x) => (Array.isArray(x) ? { h: x[0], p: x[1], v: x[2] } : x));

const tron = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** Câu hỏi khi tưới (ấp trứng thì không truyền cây): nửa số lần hỏi chính tên cây, còn lại hỏi từ khác trong kho */
export function cauHoi(c) {
  const w = c && Math.random() < 0.5 ? c : WORDS[Math.floor(Math.random() * WORDS.length)];
  const kieu = [['v', `${w.h} nghĩa là gì?`], ['h', `“${w.v}” tiếng Trung là gì?`], ['p', `${w.h} đọc thế nào?`]][Math.floor(Math.random() * 3)];
  const khac = tron(WORDS.filter((x) => x.h !== w.h)).slice(0, 3);
  return { w, f: kieu[0], hoi: kieu[1], chon: tron([w, ...khac]).map((x) => x[kieu[0]]), dung: w[kieu[0]] };
}
