// So câu máy nghe được với câu mẫu theo từng âm tiết (âm đầu · vần · thanh điệu) và soạn lời nhận xét.
// Không gọi AI. Mẹo nằm ở meo-phat-am.js, bảng chữ → pinyin ở chu-pinyin.js.
import { CHU, PHON } from './chu-pinyin.js';
import { AM_DAU, CAP_DAU, CAP_THANH, CAP_VAN, THANH, VAN } from './meo-phat-am.js';

const DAU = { ā: 'a1', á: 'a2', ǎ: 'a3', à: 'a4', ē: 'e1', é: 'e2', ě: 'e3', è: 'e4', ī: 'i1', í: 'i2', ǐ: 'i3', ì: 'i4', ō: 'o1', ó: 'o2', ǒ: 'o3', ò: 'o4', ū: 'u1', ú: 'u2', ǔ: 'u3', ù: 'u4', ǖ: 'ü1', ǘ: 'ü2', ǚ: 'ü3', ǜ: 'ü4' };
// 'mǎi' → { goc: 'mai', t: 3, viet: 'mǎi' }; không có dấu = thanh nhẹ (5)
function amTiet(s) {
  let goc = '', t = 5;
  for (const c of s) { const d = DAU[c]; if (d) { goc += d[0]; t = +d[1]; } else goc += c; }
  return { goc, t, viet: s };
}
// tách âm đầu + vần, đưa các cách viết y/w về cùng một dạng: you → iu, wei → ui, ju → jü
const YW = { yi: 'i', yin: 'in', ying: 'ing', ya: 'ia', ye: 'ie', yao: 'iao', you: 'iu', yan: 'ian', yang: 'iang', yong: 'iong', yu: 'ü', yue: 'üe', yuan: 'üan', yun: 'ün', yo: 'o', wu: 'u', wa: 'ua', wo: 'uo', wai: 'uai', wei: 'ui', wan: 'uan', wen: 'un', wang: 'uang', weng: 'ueng' };
export function tach(goc) {
  if (YW[goc]) return { d: '', v: YW[goc] };
  const m = goc.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])(.+)$/);
  if (!m) return { d: '', v: goc };
  let v = m[2];
  if (/^[jqx]$/.test(m[1]) && v[0] === 'u') v = 'ü' + v.slice(1);
  if (v === 'ue' && /^[nl]$/.test(m[1])) v = 'üe';
  if (v === 'i' && /^(zh|ch|sh|r|z|c|s)$/.test(m[1])) v = '-i';
  return { d: m[1], v };
}

let BANG = null; // chữ → các cách đọc; PT: chữ phồn thể → giản thể
let PT = null;
function bang() {
  if (BANG) return;
  BANG = new Map(); PT = new Map();
  for (const khoi of CHU.split(' ')) {
    const k = khoi.search(/[一-鿿]/), a = amTiet(khoi.slice(0, k));
    for (const c of khoi.slice(k)) { if (!BANG.has(c)) BANG.set(c, []); BANG.get(c).push(a); }
  }
  for (let i = 0; i < PHON.length; i += 2) PT.set(PHON[i], PHON[i + 1]);
}
export const cachDoc = (c) => { bang(); return BANG.get(c) || []; };

// 25 → 二十五 (máy hay ghi số bằng chữ số)
const SO = '零一二三四五六七八九';
function docSo(s) {
  if (s.length > 4 || (s.length > 1 && s[0] === '0')) return [...s].map((c) => SO[+c]).join('');
  const n = +s; if (n < 10) return SO[n];
  let out = '', hut = false;
  [...s].forEach((c, i) => { const v = s.length - 1 - i; if (c === '0') { hut = true; return; } if (hut && out) out += '零'; hut = false; out += SO[+c] + ['', '十', '百', '千'][v]; });
  return out.replace(/^一十/, '十');
}
/** Chỉ giữ chữ Hán: đổi số và chữ phồn thể về dạng giản thể */
export function chuHan(s) {
  bang();
  return [...String(s || '').replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/(\d{4})(?=年)/g, (m) => [...m].map((c) => SO[+c]).join('')).replace(/\d+/g, docSo)]
    .filter((c) => c >= '一' && c <= '鿿').map((c) => PT.get(c) || c);
}

/** Gán pinyin viết sẵn cho từng chữ của câu mẫu. Không khớp được (cột pinyin bị ghi nhầm) → null */
export function ganPinyin(chu, pinyin) {
  const p = String(pinyin || '').normalize('NFC').toLowerCase().replace(/v/g, 'ü').replace(/[^a-zà-ǿü]/g, '');
  const goc = [...p].map((c) => (DAU[c] ? DAU[c][0] : c)).join('');
  if (!chu.length || !p) return null;
  const hong = new Set();
  const di = (i, k) => {
    if (i === chu.length) return k === p.length ? [] : null;
    if (hong.has(i * 1000 + k)) return null;
    const thu = [...new Set(cachDoc(chu[i]).map((a) => a.goc))].sort((a, b) => b.length - a.length);
    if (chu[i] === '儿') thu.push('r');
    for (const g of thu) if (goc.startsWith(g, k)) {
      const sau = di(i + 1, k + g.length);
      if (sau) { const a = amTiet(p.slice(k, k + g.length)); return [g === 'r' ? { goc: 'er', t: 5, viet: 'r' } : a, ...sau]; }
    }
    hong.add(i * 1000 + k); return null;
  };
  return di(0, 0);
}

// so một chữ mẫu (chữ + âm) với một chữ nghe được → { gia: 0..1, sai: '' | 'd' | 'v' | 't' (có thể ghép), a: âm nghe được }
function soChu(mau, c, sau) {
  if (mau.c === c) return { gia: 0, sai: '' };
  const { d, v } = tach(mau.a.goc);
  const van = (x) => (x === '-i' ? 'i' : x);
  let tot = { gia: 1, sai: 'khac' };
  for (const a of cachDoc(c)) {
    const b = tach(a.goc);
    let sai = '';
    if (b.d !== d) sai += 'd';
    if (van(b.v) !== van(v)) sai += 'v';
    const t = mau.a.t, nhe = t === 5 || a.t === 5 || mau.c === '一' || mau.c === '不';
    const bienDieu = t === 3 && a.t === 2 && sau && sau.a.t === 3; // hai thanh 3 liền nhau: chữ trước đọc thành thanh 2
    if (a.t !== t && !nhe && !bienDieu) sai += 't';
    const gia = sai === '' ? 0 : sai === 't' ? 0.4 : sai === 'd' || sai === 'v' ? 0.5 : sai === 'dt' || sai === 'vt' ? 0.8 : 1;
    if (gia < tot.gia) tot = { gia, sai, a, d: b.d, v: b.v };
  }
  return tot;
}

const TEN = { 1: 'thanh 1', 2: 'thanh 2', 3: 'thanh 3', 4: 'thanh 4', 5: 'thanh nhẹ' };
function loi(mau, k) {
  const { d, v } = tach(mau.a.goc), phan = [], meo = [];
  const viet = (x) => (x === '' ? 'không có âm đầu' : x);
  if (k.sai.includes('d')) {
    phan.push(d && k.d ? `âm đầu ${d} nghe thành ${k.d}` : d ? `thiếu âm đầu ${d}` : `thừa âm đầu ${viet(k.d)}`);
    meo.push(CAP_DAU[d + '>' + k.d] || AM_DAU[d] || 'Chữ này không có âm đầu, vào thẳng phần vần.');
  }
  if (k.sai.includes('v')) {
    const ten = (x) => (x === '-i' ? 'i' : x);
    phan.push(`vần ${ten(v)} nghe thành ${ten(k.v)}`);
    meo.push(CAP_VAN[v + '>' + k.v] || VAN[v]);
  }
  if (k.sai.includes('t')) { phan.push(`${TEN[mau.a.t]} nghe thành ${TEN[k.a.t]}`); meo.push(CAP_THANH[mau.a.t + '>' + k.a.t] || THANH[mau.a.t]); }
  const dung = [!k.sai.includes('d') && 'âm đầu', !k.sai.includes('v') && 'vần', !k.sai.includes('t') && 'thanh điệu'].filter(Boolean);
  const s = phan.join(', ');
  return { note: s[0].toUpperCase() + s.slice(1) + (dung.length ? ` (đúng ${dung.join(' và ')})` : '') + '.', meo: meo.filter(Boolean) };
}

/** Chấm một câu: nghe = chữ máy nghe được, mau = câu mẫu, pinyin = pinyin của câu mẫu (có thể sai hoặc trống) */
export function chamCau(nghe, mau, pinyin) {
  const M = chuHan(mau), N = chuHan(nghe);
  if (!N.length || !M.length) return { score: 0, mistakes: [], comment: 'Mọt chưa nghe rõ, bạn nói to và gần micro hơn nhé.', tips: [] };
  const am = ganPinyin(M, pinyin);
  const T = M.map((c, i) => ({ c, a: am ? am[i] : cachDoc(c)[0] || { goc: '', t: 5, viet: '' } }));
  const m = T.length, n = N.length;
  // xếp hai câu thẳng hàng với nhau sao cho ít lỗi nhất
  const G = T.map((x, i) => N.map((c) => soChu(x, c, T[i + 1])));
  const D = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i && j ? 0 : i + j)));
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) D[i][j] = Math.min(D[i - 1][j - 1] + G[i - 1][j - 1].gia * 1.5, D[i - 1][j] + 1, D[i][j - 1] + 1);
  const cap = [];
  for (let i = m, j = n; i || j;) {
    if (i && j && Math.abs(D[i][j] - D[i - 1][j - 1] - G[i - 1][j - 1].gia * 1.5) < 1e-6) { cap.unshift([i - 1, j - 1]); i--; j--; }
    else if (i && Math.abs(D[i][j] - D[i - 1][j] - 1) < 1e-6) { cap.unshift([i - 1, -1]); i--; }
    else { cap.unshift([-1, j - 1]); j--; }
  }
  const mistakes = [], meo = [];
  let diem = 0, thua = 0, thieu = '', du = '', dung = 0;
  const xa = (ten, s) => { if (s) mistakes.push({ want: ten === 'thiếu' ? s : '+ ' + s, got: '', note: ten === 'thiếu' ? 'Mọt không nghe thấy phần này, bạn đọc đủ chữ nhé.' : 'Phần này không có trong câu mẫu.' }); };
  for (const [i, j] of cap) {
    if (j < 0) { xa('thừa', du); du = ''; thieu += T[i].c; continue; }
    if (i < 0) { xa('thiếu', thieu); thieu = ''; du += N[j]; thua++; continue; }
    xa('thiếu', thieu); xa('thừa', du); thieu = du = '';
    const k = G[i][j];
    if (!k.sai) { diem++; dung++; continue; }
    const want = T[i].c + (T[i].a.viet ? ` (${T[i].a.viet})` : '');
    if (k.sai === 'khac' || k.gia >= 1) { const a = cachDoc(N[j])[0]; mistakes.push({ want, got: N[j] + (a ? ` (${a.viet})` : ''), note: 'Chữ này Mọt chưa nghe ra, bạn đọc chậm và rõ từng chữ nhé.' }); continue; }
    diem += 1 - k.gia - 0.1;
    const l = loi(T[i], k);
    mistakes.push({ want, got: `${N[j]} (${k.a.viet})`, note: l.note });
    for (const x of l.meo) if (!meo.includes(x)) meo.push(x);
  }
  xa('thiếu', thieu); xa('thừa', du);
  const score = Math.max(0, Math.min(100, Math.round((diem - thua * 0.5) / m * 100)));
  const comment = !mistakes.length ? 'Chuẩn cả câu rồi, giỏi quá! 🎉'
    : score < 30 ? 'Mọt nghe khác câu mẫu khá nhiều. Bạn bấm 🔊 nghe lại, rồi đọc chậm từng cụm nhé.'
      : `Đúng ${dung}/${m} chữ. ` + (score >= 80 ? 'Rất tốt, chỉnh thêm chỗ dưới đây là chuẩn.' : score >= 50 ? 'Khá ổn, bạn luyện lại mấy chữ dưới đây nhé.' : 'Bạn nghe lại câu mẫu rồi đọc chậm hơn một chút nhé.');
  return { score, mistakes: score < 30 ? mistakes.slice(0, 3) : mistakes.slice(0, 8), comment, tips: score < 30 ? [] : meo.slice(0, 3) };
}
