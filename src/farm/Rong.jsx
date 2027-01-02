// Rồng con: hình vẽ sẵn (src/farm/rong/*.webp), chuyển động bằng cách uốn ảnh từng dải trên canvas.
import { useEffect, useRef, useState } from 'react';
import { uonBay } from './gio.js';
import { NHAY, TREN } from './dao.js';
import { GOC, MW, TI_BAY, VIEC_MOT, hinhMot, uonMot } from './mot.js';
import { LINH, canHinh, dangLinh, hinhLinh, huyenThoai, laLinh, moiHinh, uonLinh } from './linh.js';
import { TI_THO, VIEC_THO, buocNhay, hinhTho, uonTho } from './tho.js';
// rồng: b1, dung, bay3…; mọt: m1, m2-bay…; thỏ: t1, t2-bay…; tên không trùng nhau nên để chung một kho
const URLS = Object.fromEntries(Object.entries(import.meta.glob('./{rong,mot,tho,phuong,kylan,gautruc,cao,huou,hac}/*.webp', { eager: true, query: '?url', import: 'default' })).map(([k, v]) => [k.split('/').pop().slice(0, -5), v]));
const kho = {};
export const anh = (k) => { if (!kho[k]) { const i = new Image(); i.src = URLS[k]; kho[k] = i; } return kho[k]; };

/** Có hình mặc áo thì dùng, chưa có thì trả về tên hình thường */
export const coHinh = (ten) => (URLS[ten] ? ten : ten.replace(/-ao$/, ''));
const RONG = [0, 460, 500, 530, 720, 1030, 1360]; // bề ngang khung vẽ của rồng theo bậc (thân dài dần)
let W = 460, H = 400, DAT = 384; // khung vẽ và mặt đất, đặt lại trước mỗi lần vẽ
// cao = chiều cao hình trên khung; duoi = đuôi ở bên 't'rái hay 'p'hải; khong = lơ lửng
const HINH = {
  dung: { cao: 320, duoi: 't', tay: 1 }, 'dung-ao': { cao: 320, duoi: 't', tay: 1 }, bay: { rong: 486, bay: 1 }, 'bay-ao': { rong: 486, bay: 1 },
  an: { cao: 300, duoi: 't' }, ngu: { cao: 228 }, doc: { cao: 300, duoi: 't' }, hat: { cao: 318, duoi: 'p' }, doi: { cao: 296, duoi: 'p' },
  b1: { cao: 236, duoi: 't' }, b3: { cao: 338, duoi: 't' }, b4: { cao: 344, duoi: 't' }, b5: { cao: 350, duoi: 'p', khong: 1, dau: 0.25 }, b6: { cao: 366, khong: 1, dau: 0.62 },
  // bề ngang lúc bay tính sao cho cái đầu to đúng bằng lúc đứng
  bay3: { rong: 512, bay: 1 }, bay4: { rong: 701, bay: 1 }, bay5: { rong: 1009, bay: 1 }, bay6: { rong: 1339, bay: 1 },
  nbay5: { rong: 762, bay: 1 }, nbay6: { rong: 806, bay: 1 }, // thân ngắn, dùng ở cả nông trại lẫn trên web; bay5, bay6 chỉ còn để tính cỡ
};
// động tác riêng của từng bậc: nhân cùng một tỉ lệ để đầu luôn to bằng lúc đứng
const TI_LE = { 1: 1, 3: 1.03, 4: 1.05, 5: 1.12, 6: 1.12 }, DONG_TAC = ['an', 'ngu', 'vo', 'doc', 'hat', 'doi'];
for (const b in TI_LE) for (const a of DONG_TAC) HINH[`b${b}-${a}`] = { ti: TI_LE[b], duoi: b === '1' ? '' : a === 'hat' || a === 'doi' || b > 4 ? 'p' : 't', nhe: b > 4 ? 0.45 : 1 };
// đòn võ của Rồng non là hoạt hình thật nhiều khung: neo = bàn chân trụ nằm ở đâu theo bề ngang hình
const KHUNG = { vo: [['vo-1', 0], ['vo-2', 0.62], ['vo-3', 0.7], ['vo-4', 0.77], ['vo-3', 1.12], ['vo-2', 1.2], ['vo-1', 1.32]] }, VONG = 2.1;
Object.assign(HINH, { 'vo-1': { ti: 1.085, neo: 0.5, duoi: 't' }, 'vo-2': { ti: 1.085, neo: 0.568, duoi: 't' }, 'vo-3': { ti: 1.085, neo: 0.547, duoi: 't' }, 'vo-4': { ti: 1.085, neo: 0.507, duoi: 't' } });
const khungNay = (ten, t) => { const ds = KHUNG[ten]; if (!ds) return ten; let kq = ds[0][0]; for (const [k, luc] of ds) if (t % (ds.vong || VONG) >= luc) kq = k; return kq; };
export const coAo = () => true;
for (const b in GOC) for (const a of ['', ...VIEC_MOT.map((v) => '-' + v)]) HINH[`m${b}${a}`] = { ti: (GOC[b][0] / GOC[b][1]) * (a === '-bay' ? TI_BAY : 1), khong: a === '-bay' ? 1 : 0 };
for (const b in TI_THO) for (const a of ['', ...VIEC_THO.map((v) => '-' + v), '-nhay']) HINH[`t${b}${a}`] = { ti: TI_THO[b], khong: a === '-bay' ? 1 : 0 };
for (const b of [2, 3, 4, 5, 6]) { KHUNG[`t${b}-nhay`] = buocNhay(b); KHUNG[`t${b}-nhay-ao`] = buocNhay(b, '-ao'); }
// hình mặc áo gấm: cùng khổ, cùng tư thế với hình thường, tên thêm -ao. Hình nào chưa có thì dùng hình thường
for (const t in HINH) if (!/ao$/.test(t) && !HINH[t + '-ao']) HINH[t + '-ao'] = HINH[t];
for (const l in LINH) Object.assign(HINH, dangLinh(l));
KHUNG['vo-ao'] = KHUNG.vo.map(([k, l]) => [k + '-ao', l]);
const mac = (ten, ao) => (ao && !/-ao$/.test(ten) && (URLS[ten + '-ao'] || (KHUNG[ten] && URLS['vo-1-ao'])) ? ten + '-ao' : ten);

// ảnh thu sẵn về đúng cỡ sẽ hiện (thu dần từng nửa) để nét mịn, không răng cưa
const coSan = {};
// phượng, kỳ lân nét mảnh, màu nhạt: thêm viền sẫm mảnh và làm đậm màu để không chìm vào nền
function demNet(a, dam) {
  const tao = () => { const e = document.createElement('canvas'); e.width = a.width; e.height = a.height; return [e, e.getContext('2d')]; }, [bong, b] = tao(), [kq, c] = tao(), v = Math.max(0.6, a.width / 420);
  b.drawImage(a, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#4a2a20'; b.fillRect(0, 0, a.width, a.height);
  c.globalAlpha = 0.5; for (let i = 0; i < 8; i++) c.drawImage(bong, Math.cos((i * Math.PI) / 4) * v, Math.sin((i * Math.PI) / 4) * v);
  c.globalAlpha = 1; c.drawImage(a, 0, 0); c.globalCompositeOperation = 'multiply'; c.globalAlpha = dam; c.drawImage(a, 0, 0); return kq;
}
/** Ảnh ten thu về rộng w điểm ảnh */
export function thuAnh(ten, w) {
  const im = anh(ten); w = Math.min(im.naturalWidth, Math.max(1, Math.round(w)));
  const khoa = ten + w; if (coSan[khoa]) return coSan[khoa];
  const cao = Math.max(1, Math.round((im.naturalHeight * w) / im.naturalWidth)); let a = im, aw = im.naturalWidth, ah = im.naturalHeight;
  for (;;) { const cuoi = aw / 2 <= w, bw = cuoi ? w : Math.round(aw / 2), bh = cuoi ? cao : Math.round(ah / 2), e = document.createElement('canvas'); e.width = bw; e.height = bh; const x = e.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(a, 0, 0, bw, bh); a = e; aw = bw; ah = bh; if (cuoi) break; }
  if (/^[pk]\d/.test(ten)) a = demNet(a, ten[1] === '7' ? 0.15 : 0.38);
  coSan[khoa] = a; return a;
}
function hinhCo(ten, k) {
  const im = anh(ten), h = HINH[ten]; if (!im.complete || !im.naturalWidth) return null;
  const f = h.ti ? h.ti : h.rong ? h.rong / im.naturalWidth : h.cao / im.naturalHeight, w = im.naturalWidth * f;
  return { e: thuAnh(ten, w * k), rong: w, dai: im.naturalHeight * f };
}

const chonHinh = (loai, bac, act, ao) => mac(LINH[loai] ? hinhLinh(loai, bac, act) : (loai === 'mot' ? hinhMot : loai === 'tho' ? hinhTho : hinhThuong)(bac, act), ao);
const beKhung = (loai, bac) => (LINH[loai] ? LINH[loai].w : loai === 'rong' ? RONG[bac] : MW), caoKhung = (loai) => (LINH[loai] ? LINH[loai].h : 400);
const datKhung = (loai, bac) => { W = beKhung(loai, bac); H = caoKhung(loai); DAT = H - 16; };
const canTai = (ten) => (laLinh(ten) ? canHinh(ten) : (KHUNG[ten] || [[ten]]).map(([i]) => i));
function hinhThuong(bac, act) {
  const rieng = `b${bac}-${act}`;
  if (bac === 1) return HINH[rieng] ? rieng : 'b1';
  if (act === 'di' || act === 'chay') return bac > 4 ? 'nbay' + bac : bac > 2 ? 'bay' + bac : 'bay';
  if (bac > 2) return HINH[rieng] ? rieng : 'b' + bac;
  return HINH[act] || KHUNG[act] ? act : 'dung';
}
const S = Math.sin, em = (p) => { const q = Math.max(0, Math.min(1, p)); return q * q * (3 - 2 * q); };
// thở [biên độ, nhịp], đung đưa [biên độ, nhịp]: nhịp chậm, hai sóng lệch nhau nên không đều như máy
const NHIP = { ngu: [0.014, 1.15, 0, 0], hat: [0.005, 2.6, 11, 1.7], an: [0.005, 3.4, 3, 1.2], doi: [0.005, 1, 3, 0.75], doc: [0.005, 1.5, 4, 0.8], vo: [0.005, 2, 9, 2.1], khac: [0.006, 1.6, 5, 0.95] };
// những ảnh gốc vẽ nhìn sang trái: lật lại để mọi hình đều nhìn sang phải, nơi dùng chỉ việc quay cả con theo vị trí
const TRAI = /^((b[1-6]-|[mt]1-|[pk]7-)?ngu|b5|(b[3-6]-)?(hat|doi)|k7-(ngoi|doc))(-ao)?$/;
function uon(c, tam, ten, act, t, k, tu) {
  if (!TRAI.test(ten)) return uonThang(c, tam, ten, act, t, k, tu);
  c.save(); c.translate(Math.floor(W * k) / k, 0); c.scale(-1, 1); const v = uonThang(c, tam, ten, act, t, k, tu); c.restore();
  return v && { ...v, x0: W - v.x0 - v.w, dau: W - (v.dau || v.x0 + v.w * (/ngu/.test(ten) ? 0.3 : 0.34)) };
}
/** Vẽ một hình đã uốn vào c, dùng tam (canvas trong suốt cùng cỡ) làm trung gian */
function uonThang(c, tam, ten, act, t, k, tu = 99) {
  if (laLinh(ten)) return uonLinh(c, thuAnh, ten, act, t, tu, k, W, H, DAT);
  ten = khungNay(ten, t); const o = hinhCo(ten, k), h = HINH[ten]; if (!o) return null;
  if (/^m/.test(ten)) return uonMot(c, tam, o.e, ten, o.rong, o.dai, act, t, k, W, H, DAT);
  if (/^t/.test(ten)) return uonTho(c, tam, o.e, ten, o.rong, o.dai, act, t, k, W, H, DAT);
  const im = o.e, w = o.rong, ch = o.dai, f = ch / im.height, x0 = h.neo ? W / 2 - 14 - w * h.neo : (W - w) / 2;
  const di = act === 'di' || act === 'chay', bong = h.bay || h.khong;
  let len = bong ? 26 + S(t * 1.25) * 8 : 0;
  if (/^b1/.test(ten) && act !== 'ngu') { // trong vỏ trứng: nhảy tưng tưng
    const p = (t * (di ? NHAY : 0.42)) % 1, tren = di ? TREN : 0.24, q = p / tren, cao = di ? 40 : 26;
    if (q < 1) len = cao * 4 * q * (1 - q);
  }
  if (act === 'tung' && !bong) { const q = ((t * NHAY) % 1) / TREN; if (q < 1) len = 52 * 4 * q * (1 - q); } // nhảy từng bước trên lối đi
  const y0 = DAT - ch - len;
  const [ta, tn, la, ln] = NHIP[act] || NHIP.khac, tho = ta * S(t * tn), lac = la * (0.8 * S(t * ln) + 0.2 * S(t * ln * 1.7 + 1));
  const dam = act === 'vo' ? (ten === 'vo-4' ? 1 : /^vo/.test(ten) ? 0 : em(S(t * 2.1) * 1.15)) : 0; // tung cước: đưa ra, thu về đều
  const sw = im.width, sh = im.height, bh = 2 / f;
  tam.setTransform(k, 0, 0, k, 0, 0); tam.clearRect(0, 0, W, H);
  if (h.bay) { const e = uonBay(im, ten, x0, y0, w, ch, W, H, k, t); if (e) { c.drawImage(e, 0, 0, W, H); return { x0, y0, w, ch, len, dam }; } }
  if (h.bay) tam.drawImage(im, x0, y0, w, ch);
  else for (let y = 0; y < sh; y += bh) {
    const cao = Math.min(bh + Math.max(0.6, 1.3 / k) / f, sh - y);
    tam.drawImage(im, 0, y, sw, cao, x0 + lac * (1 - y / sh) ** 1.6, DAT - len - (ch - y * f) * (1 + tho), w, cao * f * (1 + tho));
  }
  const buoc = Math.max(1, Math.round(1.25 * k)) / k; // dải rộng tròn điểm ảnh để ghép khít, không bị trong suốt. Sóng truyền dọc thân: đầu gần như yên, càng về đuôi càng mềm
  for (let x = 0; x < W; x += buoc) {
    const xn = (x - x0) / w; let dy = 0;
    if (h.bay) { const e = 1 - em(xn * 1.15); dy = (3 + 20 * e) * S(t * 2.7 + xn * 5) + 5 * e * S(t * 1.6 + xn * 8 + 1); }
    else if (h.khong) { const d = Math.abs(xn - h.dau); dy = 2 * S(t * 1.25) + 16 * em((d - 0.12) * 1.5) * S(t * 1.9 - d * 5); }
    else if (act !== 'ngu' && h.duoi !== '') {
      const d = h.duoi === 'p' ? 1 - xn : xn, m = (act === 'doi' ? 0.4 : 1) * (h.nhe || 1);
      if (d < 0.38) dy = m * 13 * ((0.38 - d) / 0.38) ** 1.6 * (S(t * 1.7 + d * 6) + 0.25 * S(t * 2.9 + d * 9));
      if (h.tay && xn > 0.77) dy -= 15 * em((xn - 0.77) / 0.23) * (0.5 + 0.5 * S(t * 4.2)) * em(S(t * 0.6) * 2 + 0.6);
      if (dam && !h.neo && !h.nhe && xn > 0.62) dy -= 20 * em((xn - 0.62) / 0.38) * dam;
    }
    c.drawImage(tam.canvas, x * k, 0, buoc * k, H * k, x, dy, buoc, H);
  }
  return { x0, y0, w, ch, len, dam };
}
function phu(c, ten, act, t, v, lat) { // lat = cả con đang bị lật gương: lật ngược chữ lại cho khỏi ngược
  const chu = (s, x, y, co, mo = 1) => { c.globalAlpha = Math.max(0, Math.min(1, mo)); c.font = `${co}px system-ui,"Apple Color Emoji",sans-serif`; c.save(); c.translate(x, y); if (lat) c.scale(-1, 1); c.fillText(s, 0, 0); c.restore(); c.globalAlpha = 1; };
  c.textAlign = 'center'; c.fillStyle = '#4a2f27';
  const dau = v.dau || v.x0 + v.w * (/ngu$/.test(ten) ? 0.3 : /hat$/.test(ten) ? 0.34 : 0.66), cao = v.y0;
  if (act === 'ngu') [0, 0.5].forEach((l) => { const p = (t * 0.4 + l) % 1; chu('z', dau + 70 + p * 34, cao + 40 - p * 60, 26 + p * 18, S(p * Math.PI) * 1.2); });
  if (act === 'hat') [0, 0.33, 0.66].forEach((l, i) => { const p = (t * 0.45 + l) % 1; c.fillStyle = ['#e2574c', '#3f8fd8', '#57a639'][i]; chu(i % 2 ? '♫' : '♪', dau - 120 + i * 95 + S(p * 7) * 10, cao + 90 - p * 90, 34, S(p * Math.PI) * 1.3); });
  if (act === 'vo' && v.dam > 0.35) chu('💥', Math.min(W - 26, v.x0 + v.w + 14), cao + v.ch * 0.62, 34 + v.dam * 22, v.dam);
}
/** Tiến hoá: sáng dần → thu vào quầng sáng → hình mới lớn dần ra */
const LAU = 4200, HOA = 420;
const lopMoi = (k) => { const e = document.createElement('canvas'); e.width = W * k; e.height = H * k; return e.getContext('2d'); };
function hoa(c, tam, lop, cu, moi, p, t, k) {
  const quang = S(Math.PI * em(p)), X = W / 2, Y = DAT - 160;
  c.save(); c.translate(X, Y); c.rotate(t * 0.35); c.globalAlpha = quang * 0.7;
  for (let i = 0; i < 14; i++) { c.rotate(Math.PI / 7); const g = c.createLinearGradient(0, 0, 0, -225); g.addColorStop(0, '#fff3b0'); g.addColorStop(1, 'rgba(255,220,110,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(-22, -225); c.lineTo(22, -225); c.fill(); }
  c.restore();
  const ve = (ten, mo, trang, co) => {
    if (mo <= 0) return;
    lop.globalCompositeOperation = 'source-over'; lop.globalAlpha = 1; lop.setTransform(k, 0, 0, k, 0, 0); lop.clearRect(0, 0, W, H); uon(lop, tam, ten, 'vui', t, k);
    lop.globalCompositeOperation = 'source-atop'; lop.globalAlpha = trang; lop.fillStyle = '#fffbe6'; lop.fillRect(0, 0, W, H);
    c.globalAlpha = mo; c.save(); c.translate(X, Y); c.scale(co, co); c.drawImage(lop.canvas, -X, -Y, W, H); c.restore();
  };
  ve(cu, 1 - em((p - 0.42) / 0.14), em(p / 0.36), 1 - 0.25 * em((p - 0.2) / 0.3));
  ve(moi, em((p - 0.42) / 0.14), 1 - em((p - 0.62) / 0.34), 0.75 + 0.25 * em((p - 0.44) / 0.34));
  c.globalAlpha = quang; const g = c.createRadialGradient(X, Y, 0, X, Y, 170); g.addColorStop(0, 'rgba(255,250,215,.75)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  c.textAlign = 'center'; c.font = '24px sans-serif';
  for (let i = 0; i < 18; i++) { const q = (p * 1.5 + i / 18) % 1, R = 40 + em(q) * 180, go = i * 2.4 + p * 1.6; c.globalAlpha = S(q * Math.PI) * quang; c.fillStyle = i % 2 ? '#ffd34d' : '#fff'; c.fillText('✦', X + Math.cos(go) * R, Y + S(go) * R * 0.9); }
  c.globalAlpha = 1;
}

// Bậc càng cao càng lung linh: [độ sáng hào quang, số sao, cỡ sao, tia sáng xoay]; hào quang và tia sáng chỉ dành cho huyền thoại
const LUNG = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 2, 8, 0], [0.14, 4, 9, 0], [0.26, 6, 11, 0], [0.38, 9, 13, 0.1], [0.55, 14, 15, 0.24]];
const MAU_SAO = ['#f2a81d', '#ffcf3f', '#fff2b8', '#5fc9bd', '#f08a7a'];
function hao(c, bac, t, mo, lung) { // lung: đang ở trên không thì quầng nâng theo thân
  const [sang, , , tia] = LUNG[bac] || LUNG[1]; if (!sang) return; const X = W / 2, Y = DAT - (lung ? 184 : 100), R = Math.min(W / 2, 176) * (0.94 + 0.06 * S(t * 1.6));
  c.save(); c.translate(X, Y); c.globalAlpha = sang * mo; const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(255,206,74,1)'); g.addColorStop(0.35, 'rgba(255,200,72,.72)'); g.addColorStop(0.7, 'rgba(255,192,66,.2)'); g.addColorStop(0.88, 'rgba(255,188,62,.05)'); g.addColorStop(1, 'rgba(255,186,60,0)'); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2);
  if (tia) { c.rotate(t * 0.16); c.globalAlpha = tia * mo; const h = c.createRadialGradient(0, 0, R * 0.25, 0, 0, R); h.addColorStop(0, 'rgba(255,214,90,1)'); h.addColorStop(1, 'rgba(255,214,90,0)'); c.fillStyle = h; for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-R * 0.09, -R); c.lineTo(R * 0.09, -R); c.fill(); } }
  c.restore();
}
function saoNhay(c, bac, t, mo) {
  const [, n, co] = LUNG[bac] || LUNG[1], B = Math.min(W * 0.46, 200);
  for (let i = 0; i < n; i++) {
    const q = t / (1.9 + (i % 4) * 0.35) + i * 0.618, v = Math.floor(q), a = (i + v * 0.38) * 2.4, r = 0.84 + 0.14 * Math.abs(S(i * 7.1 + v * 3.3)), m = S((q - v) * Math.PI), e = co * m * (i % 3 ? 0.75 : 1.2);
    c.save(); c.translate(W / 2 + Math.cos(a) * B * r, DAT - 160 + S(a) * 152 * r); c.rotate((q - v) * 0.8); c.globalAlpha = m * mo; c.fillStyle = MAU_SAO[(i + v) % (bac > 4 ? 5 : 3)];
    c.beginPath(); for (let j = 0; j < 8; j++) { const g = (j * Math.PI) / 4, l = j % 2 ? e * 0.22 : e; c.lineTo(Math.cos(g) * l, S(g) * l); } c.fill(); c.restore();
  }
}

/** Hình bay chiếm bao nhiêu phần bề ngang khung vẽ */
export const beBay = (loai, bac) => (bac < 2 || loai === 'tho' ? 0 : loai === 'mot' ? 0.75 : LINH[loai] ? LINH[loai].be[bac] / LINH[loai].w : HINH[hinhThuong(bac, 'di')].rong / RONG[bac]);
/** Hình đại diện của một con: tên tệp trong kho hình */
export const hinhDung = (p) => anh(coHinh((LINH[p.pet] ? LINH[p.pet].g + p.bac + '-dung' : p.pet === 'mot' ? 'm' + p.bac : p.pet === 'tho' ? 't' + p.bac : p.bac === 2 ? 'dung' : 'b' + p.bac) + (p.mac ? '-ao' : ''))).src;
export const bacRong = (bac) => RONG[bac] || 460;
/** Mỗi điểm CSS đang chiếm mấy điểm ảnh thật: tính cả phóng trang (Ctrl +) lẫn chụm hai ngón tay */
const netMan = () => Math.min(4, (window.devicePixelRatio || 1) * ((window.visualViewport && window.visualViewport.scale) || 1));
/** nguoi = đang hoá hình người (chỉ phượng, kỳ lân bậc 6) */
export function Rong({ loai = 'rong', bac: capThat, nguoi, act, ao, className, vua = 1, bong = true }) {
  const bac = nguoi && huyenThoai(loai) && capThat > 5 ? 7 : capThat; // 7 = hoá hình, lớp sáng vẫn như bậc 6
  const ref = useRef(null), p = useRef({}), [co, setCo] = useState(0);
  useEffect(() => { let t; const on = () => { clearTimeout(t); t = setTimeout(() => setCo(ref.current ? Math.round(ref.current.clientWidth * netMan()) : 0), 250); }, vv = window.visualViewport; window.addEventListener('resize', on); if (vv) vv.addEventListener('resize', on); return () => { clearTimeout(t); window.removeEventListener('resize', on); if (vv) vv.removeEventListener('resize', on); }; }, []); // phóng to, thu nhỏ thì vẽ lại cho nét
  if (p.current.bac && p.current.loai !== loai) p.current.hoa = null;
  else if (p.current.bac && p.current.bac !== bac) p.current.hoa = { cu: chonHinh(loai, p.current.bac, 'vui', ao), luc: performance.now() };
  Object.assign(p.current, { loai, bac, act, ao, bong });
  useEffect(() => {
    datKhung(loai, bac); const cv = ref.current, k = Math.max(0.3, Math.min(2, Math.ceil(((cv.clientWidth || 160) * netMan() * 1.25 * 20) / W) / 20)); cv.width = W * k; cv.height = H * k;
    const c = cv.getContext('2d'), tam = lopMoi(k), lop = lopMoi(k);
    const yen = matchMedia('(prefers-reduced-motion:reduce)').matches; let id = 0, song = true, nay = null, cu = null, doi = 0, cuoi = 0;
    // một tư thế đủ bóng, hình, biểu tượng, vẽ mờ theo mo
    const the = (d, t, mo) => {
      const h = HINH[khungNay(d.ten, t)], lung = h.bay || h.khong;
      lop.globalCompositeOperation = 'source-over'; lop.globalAlpha = 1; lop.setTransform(k, 0, 0, k, 0, 0); lop.clearRect(0, 0, W, H);
      if (p.current.bong) { lop.fillStyle = 'rgba(42,74,24,.18)'; lop.beginPath(); lop.ellipse(W / 2, DAT + 4, lung ? 78 - S(t * 1.25) * 5 : 100, 9, 0, 0, 7); lop.fill(); }
      const v = uon(lop, tam, d.ten, d.act, t, k, t - (d.tu ?? -99)); if (v && d.act !== 'canh') phu(lop, d.ten, d.act, t, v, /^scaleX?\(-/.test(cv.parentElement?.style.transform || ''));
      c.globalAlpha = mo; c.drawImage(lop.canvas, 0, 0, W, H); c.globalAlpha = 1;
    };
    const ve = (ms) => {
      if (!song) return; id = requestAnimationFrame(ve); datKhung(loai, bac); if (yen && ms - cuoi < 400) return; cuoi = ms;
      const s = p.current, t = yen ? 0.4 : ms / 1000, ten = chonHinh(loai, s.bac, s.act, s.ao), q = s.hoa ? (ms - s.hoa.luc) / LAU : 2;
      if (canTai(ten).some((i) => !anh(i).complete)) return; // chưa tải xong thì giữ hình đang có
      c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
      if (q < 1 && !yen) { nay = { ten, act: 'vui' }; cu = null; hoa(c, tam, lop, s.hoa.cu, ten, Math.max(0, q), t, k); return; }
      s.hoa = null;
      if (!nay || nay.ten !== ten || nay.act !== s.act) { cu = nay && nay.ten === ten && !KHUNG[ten] && (s.act === 'tung' || nay.act === 'tung') ? null : nay; doi = ms; nay = { ten, act: s.act, tu: ms / 1000 }; }
      const m = cu ? (ms - doi) / HOA : 1, lung = s.act === 'ngu' ? 0.6 : 1; // ngủ thì dịu bớt
      if (huyenThoai(loai)) hao(c, Math.min(6, s.bac), t, lung, (HINH[ten].bay || HINH[ten].khong) && !/^[ps].-bay/.test(ten)); // chỉ phượng, kỳ lân có hào quang; rồng đã có bụi vàng riêng lúc bay, thú thường chỉ có vài ngôi sao
      if (m < 1 && !yen) { the(cu, t, 1 - em((m - 0.35) / 0.65)); the(nay, t, em(m / 0.65)); } else { cu = null; the(nay, t, 1); }
      if (loai !== 'rong') saoNhay(c, Math.min(6, s.bac), t, lung);
    };
    id = requestAnimationFrame(ve);
    return () => { song = false; cancelAnimationFrame(id); };
  }, [co, bac, loai]);
  // nạp sẵn hình của bậc này để đổi động tác không bị chớp
  useEffect(() => { if (LINH[loai]) { moiHinh(loai, bac).forEach(anh); if (bac < 6) canHinh(chonHinh(loai, bac + 1, 'vui')).forEach(anh); return; } (loai === 'mot' ? ['m' + bac, ...VIEC_MOT.filter((a) => bac > 1 || (a !== 'di' && a !== 'bay')).map((a) => `m${bac}-${a}`)] : loai === 'tho' ? ['t' + bac, ...VIEC_THO.filter((a) => bac > 1 || (a !== 'bay' && a !== 'thu')).map((a) => `t${bac}-${a}`)] : bac === 2 ? ['dung', 'bay', 'an', 'vo-1', 'vo-2', 'vo-3', 'vo-4', 'doc', 'hat', 'doi', 'ngu'] : ['b' + bac, ...(bac > 2 ? [(bac > 4 ? 'nbay' : 'bay') + bac] : []), ...DONG_TAC.map((a) => `b${bac}-${a}`)]).forEach((t) => anh(mac(t, ao))); if (bac < 6) anh(chonHinh(loai, bac + 1, 'vui')); }, [loai, bac, ao]);
  return <canvas ref={ref} className={className} style={{ '--rg': beKhung(loai, bac) / 460, '--vua': vua, ...(LINH[loai] && { marginTop: `calc(var(--c) * var(--rg) * var(--vua) * ${-(caoKhung(loai) - 400) / beKhung(loai, bac)})` }) }} width={beKhung(loai, bac)} height={caoKhung(loai)} aria-hidden="true" />;
}

/** Bề ngang thẻ để rồng đứng to đúng bằng rồng bay dài L điểm ảnh */
export function coDung(bac, ao, L) { const h = HINH[bac === 2 ? (ao ? 'bay-ao' : 'bay') : 'bay' + bac]; return (L / h.rong) * 460 / 1.5; }
