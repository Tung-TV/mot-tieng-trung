// Rồng đi lại trên mọi trang: đứng nghỉ ở mép dưới → lượn sóng bay hẳn ra ngoài màn hình → bay ngược lại → về đậu, hoặc nằm ngủ ở chỗ trống.
// Rồng bay phía sau các khung nội dung (lớp nằm dưới trang), chỉ hiện ở phần nền nên không che chữ; từ xa thì nhỏ, lại gần thì to, có bụi vàng theo sau.
// Chỉ quay đầu lúc đã khuất hẳn ngoài mép, nên trên màn hình không bao giờ thấy rồng lật ngửa hay dựng đứng. Thân uốn theo đúng đường mà đầu vừa lượn qua. Bậc Sơ sinh còn trong vỏ trứng nên chỉ nhảy dọc mép dưới.
import { useEffect, useRef, useState } from 'react';
import { quayVao } from './dao.js';
import { taoBui } from './bui.js';
import { taoGio } from './gio.js';
import { anh, coDung, coHinh, thuAnh } from './Rong.jsx';
const BANNER = '.banner,.hero,.rhero,.kc-hero,.cd-hero,[data-banner]';
const DAI = [0, 0, 0.085, 0.1, 0.14, 0.215, 0.35], TOI_THIEU = [0, 0, 88, 102, 142, 204, 276], VAN = [0, 58, 150, 170, 195, 225, 260];
const TAM = 0.64; // đường bay chạy qua chỗ này của hình (tính từ trên xuống)
const LE = (b) => Math.min(innerWidth * 0.3, 76 + Math.max(0, b - 2) * 22); // con lớn đứng xa mép hơn để cuộn mình không bị lẹm
const HINH_BAY = [0, 0, 'bay', 'bay3', 'bay4', 'nbay5', 'nbay6'], NGAN = [1, 1, 1, 1, 1, 0.755, 0.602]; // bậc 5, 6 dùng thân ngắn, đầu vẫn to như cũ
/** Màn điện thoại, máy tính bảng dọc: các khung chiếm gần hết bề ngang, nép ra sau là mất hút. Nên thú nhỏ lại, đứng trước khung ở chỗ không có chữ (nocBanner, nho), chỉ lúc bay mới chui ra sau; hết chỗ thì lùi vào mép trái, ló ra một phần */
export const manNho = () => innerWidth < 900;
export const CO_NHO = 0.66;
const daiBay = (b) => Math.max(TOI_THIEU[b], innerWidth * DAI[b]);
/** Bề ngang thẻ .ptg của rồng ở bậc b: đứng và bay cùng một cỡ */
export const beNgang = (b, ao) => (b < 2 ? (manNho() ? 62 : 84) : coDung(b, ao, daiBay(b)));
let lop = null, gio, bui = null;
// chỗ (x, y) trên màn hình có chữ hay nút không
export function coChu(x, y) {
  if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
  const e = document.elementsFromPoint(x, y).find((k) => !k.closest('.ptg,.rong-bay')); if (!e) return false;
  if (e.closest('button,a,input,select,textarea,img,video')) return true;
  for (const k of e.childNodes) if (k.nodeType === 3 && k.data.trim()) { const g = document.createRange(); g.selectNodeContents(k); for (const q of g.getClientRects()) if (x > q.left - 6 && x < q.right + 6 && y > q.top - 4 && y < q.bottom + 4) return true; }
  return false;
}
// đếm xem hình rồng rộng w đứng ở tâm x, chân y thì đè lên bao nhiêu điểm có chữ
export function deChu(x, y, w) { let n = 0; for (let i = -2; i <= 2; i++) for (let j = 0; j < 5; j++) if (coChu(x + i * w * 0.24, y - 8 - j * w * 0.24)) n++; return n; }
// chỗ đậu ở mép dưới ít che chữ nhất (chừa góc phải cho nút hỗ trợ); điện thoại thì luôn về góc trái
export function choDau(w, le) { if (manNho()) return le; let tot = le, it = 99; for (let x = le; x < Math.max(le + 1, innerWidth - 170); x += 36) { const n = deChu(x, innerHeight - 6, w); if (n < it || (n === it && Math.random() < 0.35)) { it = n; tot = x; } } return tot; }
// chỗ (x, y) có phải nền trang không: không có khung, hình hay màu nền nào đè lên
export function laNen(x, y) {
  for (const e of document.elementsFromPoint(x, y)) { if (e === document.body || e === document.documentElement) return true; if (e.closest('.ptg,.rong-bay')) continue; if (/^(IMG|VIDEO|CANVAS|BUTTON)$/.test(e.tagName)) return false; const c = getComputedStyle(e); if (c.backgroundImage !== 'none' || !/^(transparent|rgba\(.*, 0\))$/.test(c.backgroundColor)) return false; }
  return true;
}
// nép sau khung thì bị che gần hết chưa
export function biChe(x, y, w) { let n = 0; for (let i = -1; i <= 1; i++) for (let j = 0; j < 4; j++) if (!laNen(x + i * w * 0.34, y + 38 - j * w * 0.27)) n++; return n > 8; }
/** Di chuyển thì chui ra sau các khung, tới nơi mới ra trước. Đang đè lên khung mà đổi lớp thì ẩn đi một nhịp rồi hiện lại cho khỏi giật */
export function taoLopSau() {
  let sau = false, t = 0; const lat = (e) => { sau = !sau; t = 0; e.style.zIndex = sau ? -1 : ''; };
  const vuong = (x, y, w) => { for (let i = -1; i <= 1; i++) for (let j = 0; j < 4; j++) if (!laNen(x + i * w * 0.36, y + 38 - j * w * 0.27)) return true; return false; };
  return { doi(e, muon, ms, x, y, w) { if (muon === sau) t = 0; else if (!t) { if (vuong(x, y, w)) t = ms; else lat(e); } else if (ms - t > 260) lat(e); }, get sau() { return sau; }, get an() { return t > 0; } };
}
// bản đồ chỗ bận (chữ, nút, hình, khung) trên màn hình, mỗi ô 30 điểm ảnh
function banDo() {
  const O = manNho() ? 20 : 30, m = Math.ceil(innerWidth / O), n = Math.ceil(innerHeight / O), k = new Uint8Array(m * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) k[j * m + i] = coChu(i * O + O / 2, j * O + O / 2) ? 2 : laNen(i * O + O / 2, j * O + O / 2) ? 0 : 1; // 2: chữ, nút; 1: khung
  return (x0, y0, x1, y1, muc = 0) => { if (x0 < 0 || y0 < 0 || x1 > innerWidth || y1 > innerHeight) return false; for (let j = Math.floor(y0 / O); j <= Math.floor((y1 - 1) / O); j++) for (let i = Math.floor(x0 / O); i <= Math.floor((x1 - 1) / O); i++) if (k[j * m + i] > muc) return false; return true; };
}
/** chan > 0: ngồi buông chân xuống trước khung, chỗ chân buông cũng không được có chữ. Chỗ ngủ rộng w cao h, cả bề cao `cao` không được chạm chữ (chạm viền khung thì được): trên nóc banner → trên nóc một khung → khoảng trống bất kỳ. Trả về { b, x, dy } tính từ góc trên trái của b */
export function nocBanner(w, h, cao = h * 0.8, chan = 0) {
  const bd = banDo(), trong = (x0, y0, x1, y1) => bd(x0, y0, x1, y1) && bd(x0, y1 - cao, x1, y1, 1), ngau = (ds) => ds[Math.floor(Math.random() * ds.length)];
  const noc = (ds) => { const kq = []; for (const b of ds) { const q = b.getBoundingClientRect(); if (q.width < 200 || q.height < 60 || q.top < h * 0.8 + 60 || q.top > innerHeight - 90) continue; for (let x = Math.min(innerWidth - 20, q.right) - w / 2 - 8; x > Math.max(50, q.left) + w / 2; x -= 24) if (trong(x - w / 2, q.top - h * 0.8, x + w / 2, q.top - 16) && (!chan || bd(x - w * 0.3, q.top + 2, x + w * 0.3, Math.min(innerHeight, q.top + chan), 1))) { kq.push({ b, x: x - q.left, dy: 0 }); break; } } return kq; };
  const a = noc(document.querySelectorAll(BANNER)); if (a.length) return a[0];
  const khung = [...document.querySelectorAll('#root *')].filter((e) => { if (e.closest('.ptg') || e.offsetWidth < 200 || e.offsetHeight < 60) return false; const q = e.getBoundingClientRect(); if (q.top < 90 || q.top > innerHeight - 90) return false; const c = getComputedStyle(e); return parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== 'none' && c.position !== 'fixed'; });
  const d = noc(khung); if (d.length) return ngau(d); if (chan && !manNho()) return null;
  if (manNho()) { // khoảng trống không có chữ, nằm trên khung cũng được; ưu tiên nửa dưới màn hình
    const rw = w * 0.57, rh = w, kq = []; for (let y = innerHeight - 12; y > rh + 90; y -= 12) for (let x = rw + 4; x < innerWidth - rw - 4; x += 12) if (bd(x - rw, y - rh, x + rw, y, 1)) kq.push([x, y]);
    const duoi = kq.filter((q) => q[1] > innerHeight * 0.45), ds = duoi.length ? duoi : kq; if (!ds.length) return null; const [x, y] = ngau(ds), b = document.elementsFromPoint(x, y - 10).find((e) => !e.closest('.ptg,.rong-bay')); if (!b) return null; const q = b.getBoundingClientRect(); return { b, x: x - q.left, dy: y - q.top, nho: true };
  }
  const t = []; for (let y = innerHeight - 70; y > h * 0.8 + 70; y -= 30) for (let x = innerWidth - w / 2 - 20; x > w / 2 + 50; x -= 30) if (trong(x - w / 2, y - h * 0.8, x + w / 2, y)) t.push([x, y]);
  if (!t.length) return null; const [x, y] = ngau(t), b = document.elementsFromPoint(x, y - 10).find((e) => !e.closest('.ptg,.rong-bay')); if (!b) return null; const q = b.getBoundingClientRect(); return { b, x: x - q.left, dy: y - q.top };
}
function moLop() {
  if (gio === undefined) { lop = document.createElement('canvas'); lop.className = 'rong-bay'; lop.setAttribute('aria-hidden', 'true'); gio = taoGio(lop); bui = taoBui(); }
  if (!gio || gio.hong) return false; if (!lop.isConnected) document.body.append(bui.cv, lop); return true;
}

/** Trả về '' (đứng) | 'di' (đang bay, đang nhảy) | 'ngu'. khung = thẻ ngoài (vị trí), than = thẻ trong */
export function useBay(khung, than, tt) {
  const [act, setAct] = useState(''), r = useRef(tt); r.current = tt;
  const { co } = tt;
  useEffect(() => {
    if (!co) { setAct(''); return undefined; }
    const yen = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let id, truoc = 0, x = 60, y = innerHeight - 56, vx = 0, huong = 1;
    const mat = taoLopSau(); let soi = 0, deo = 0, lui = false, viec = 'dung', luc = performance.now(), cho = 7000, nay = null, nha = 60, bn = null, dich = '', vet = [], mo = 0, chang = [], duong = null, hien = 0, tan = 0, an = 0, soat = 0, gocDau = 0, vongCuoi = -1e9; // an: lúc bắt đầu nấp ngoài màn hình để chờ có chỗ trống
    const dat = (a) => { if (a !== nay) { nay = a; setAct(a); } };
    const banner = () => { const e = khung.current, w = e ? e.offsetWidth : 90; const n = w * (r.current.bac > 4 ? 1.45 : 1.15); const a = nocBanner(n, w * 0.95, w * 0.86); if (a) return a; const k = nocBanner(n * 0.92, w * 0.66, w * 0.66); if (k) dich = 'ngu'; return k; }; // chỗ thấp thì nằm, không đứng kẻo cụt sừng
    const day = () => innerHeight - 56, be = () => (khung.current ? khung.current.offsetWidth : 90);
    let daXem = false; const thayCho = () => { if (!bn.b.isConnected) return false; const t = bn.b.getBoundingClientRect().top + bn.dy; return t > be() * 0.62 + 8 && t < innerHeight - 4; }; // cả mình phải nằm trong màn hình
    const cho2 = () => { // chỗ nghỉ: trên banner, hoặc mép dưới
      if (bn && bn.b.isConnected) { const q = bn.b.getBoundingClientRect(); if (thayCho()) return { x: q.left + bn.x, y: q.top + bn.dy - 46 }; } // nằm trên nóc, chân chạm mép trên
      if (lui && !r.current.noi) return { x: -be() * 0.1, y: day() };
      return { x: Math.max(LE(r.current.bac), r.current.bac > 1 ? be() * 0.72 + 8 : 0, viec === 'ngu' || dich === 'ngu' ? 0 : nha), y: day() };
    };
    const co6 = (b) => { const ten = coHinh(HINH_BAY[b] + (r.current.ao ? '-ao' : '')), im = anh(ten), L = daiBay(b) * NGAN[b]; return im.complete && im.naturalWidth ? { ten, L, H: (L * im.naturalHeight) / im.naturalWidth } : null; };
    const datCho = () => { nha = choDau(khung.current ? khung.current.offsetWidth : 90, LE(r.current.bac)); };

    // Một chặng bay ngang: y = đường nền uốn từ độ cao đầu tới độ cao cuối, cộng sóng lượn; cỡ đổi từ k0 (xa) tới k1 (gần). Luôn tiến về một phía nên đầu không bao giờ dựng đứng
    function vach(c, x0, y0, x1, y1, k0, k1, cuoi) {
      const s = x1 > x0 ? 1 : -1, D = Math.abs(x1 - x0), K = 6.283 / Math.max(240, c.L * 1.7), A = c.H * 0.62, em = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, k = (x) => k0 + (k1 - k0) * em(((x - x0) * s) / D);
      duong = { s, x1, cuoi, k, den: cuoi ? y1 : 0, f: (x) => { const d = Math.max(0, (x - x0) * s), q = Math.min(1, d / D); return y0 + (y1 - y0) * em(q) + A * k(x) * Math.sin(d * K) * em(d / 260) * (cuoi ? em((D - d) / 340) : 1); } };
    }
    // Chỗ cuộn tròn một vòng trên đường bay: nơi lộ nhiều nền trống nhất, đủ chỗ trong màn hình. len = 1 cuộn lên, -1 cuộn xuống
    function datVong(c, x0) {
      const s = duong.s, k = duong.k, het = duong.cuoi ? duong.x1 - s * c.H * 2.4 : duong.x1; let it = 6.2; duong.cuon = null; if (performance.now() - vongCuoi < 5000) return; // vừa cuộn xong thì thôi
      const xa = c.H * (x0 < 0 || x0 > innerWidth ? 0.6 : 1.6);
      for (let i = 0; i < 45; i++) {
        const px = innerWidth * (0.05 + i * 0.02), py = duong.f(px); if ((px - x0) * s < xa || (het - px) * s < 0) continue;
        for (const kv of k(px) > 0.72 ? [k(px), 0.72, 0.56] : [k(px), 0.5]) for (const len of [1, -1]) {
          const R = c.H * kv * 1.08, cy = py - len * R; if (cy - R < -R * 0.25 || cy + R * 1.2 > innerHeight || px - R < 0 || px + R > innerWidth) continue;
          let n = Math.random() * 0.8 + (len < 0 ? 0.4 : 0) + (1 - kv); for (let j = 0; j < 8 && n < it; j++) if (!laNen(px + Math.cos(j * 0.785) * R, cy + Math.sin(j * 0.785) * R)) n++;
          if (n < it) { it = n; duong.cuon = { x: px, R, len, kv }; }
        }
      }
      const q = duong.cuon; if (q) { const lech = q.kv - k(q.x); duong.k = (v) => { const a = Math.max(0, 1 - Math.abs(v - q.x) / (c.H * 3)); return k(v) + lech * a * a * (3 - 2 * a) * Math.max(0, Math.min(1, ((v - x0) * s) / xa)); }; } // lùi ra xa lúc cuộn cho lọt chỗ trống
    }
    // độ cao bay ngang lộ ra nhiều nền trống nhất (phần còn lại khuất sau các khung)
    const tang = (c, tu, gan) => { const m = c.H * 0.7, duoi = Math.max(m, innerHeight - c.H * 0.5); let tot = tu, it = 1e9; for (let i = 0; i <= 14; i++) { const y = m + ((duoi - m) * i) / 14; if (Math.abs(y - tu) > gan) continue; let n = Math.random() * 1.5; for (let j = 0; j < 12; j++) for (const d of [-0.25, 0.2]) { const px = (innerWidth * (j + 0.5)) / 12, py = y + d * c.H; if (!laNen(px, py)) n += 1; else if (coChu(px, py)) n += 0.4; } if (n < it) { it = n; tot = y; } } return tot; };
    const dauNghi = (c, o, s = 1) => [o.x + c.H * 0.35 * s, o.y + 46 - c.H * 0.45]; // đầu rồng dừng ở đâu khi đậu
    function vaoChang(c, v) { // rồng đang khuất ngoài mép: vào lại từ bên kia
      const w = innerWidth;
      if (v === 'ngang') { const y0 = tang(c, 0, 1e9), y1 = tang(c, y0, w * 0.2); x = w + c.H * 0.3; y = y0; vach(c, x, y0, -c.L * 1.5, y1, 0.55, 1.05, false); }
      else { if (!bn) { dich = ''; datCho(); } const o = cho2(), s = quayVao(o.x, w, 1), [x1, y1] = dauNghi(c, o, s); x = s > 0 ? -c.H * 0.5 : w + c.H * 0.5; y = Math.max(c.H * 0.7, y1 - Math.min(innerHeight * 0.3, Math.abs(x1 - x) * 0.3)); vach(c, x, y, s > 0 ? Math.max(x1, x + 40) : Math.min(x1, x - 40), y1, Math.abs(x1 - x) > w * 0.35 ? 0.6 : 0.85, 1, true); } // vào từ phía nào thì đậu xong nhìn đúng vào giữa
      datVong(c, x); gocDau = 0;
      const k0 = duong.k(x); vet = [[x, y, k0], [x - duong.s * c.L * 2, y, k0]];
    }
    function catCanh(b, d) { // bay lên từ chỗ đang đậu, theo đúng hướng đang nhìn
      const c = co6(b); if (!c || !moLop()) return false;
      const s = huong; [x, y] = dauNghi(c, { x, y }, s); vet = []; for (let q = 0; q < c.L * 1.3; q += 5) vet.push([x - q * s, y + c.H * 0.07 * Math.sin((q * 6.283) / (c.L * 1.4)) * Math.min(1, q / 90), 1]);
      vach(c, x, y, s > 0 ? innerWidth + c.L * 1.5 : -c.L * 1.5, tang(c, y, Math.max(90, (s > 0 ? innerWidth - x : x) * 0.4)), 1, 1.05, false);
      chang = d === 'thang' ? ['dap'] : ['ngang', 'dap']; datVong(c, x); gocDau = 0; viec = 'bay'; mo = 1; hien = 0; tan = 0; khung.current.style.opacity = 1; dat('di'); return true;
    }
    // khuất ngoài màn hình một nhịp để tìm chỗ trống; không có thì bay vào đậu ở mép dưới, không nấp lâu
    function nap(ms) { an = ms; soat = ms - 300; bn = null; duong = null; hien = 1; tan = 0; mo = 1; viec = 'bay'; dat('di'); }
    function haCanh() { an = 0; viec = dich === 'ngu' ? 'ngu' : 'dung'; luc = performance.now(); cho = viec === 'ngu' ? 40000 : 25000 + Math.random() * 15000; dich = ''; duong = null; hien = tan = 0; dat(viec === 'ngu' ? 'ngu' : ''); }

    function veBay(b, t, dt) {
      const c = co6(b); if (!c) return; const tl = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, cw = Math.round(W * tl), ch = Math.round(H * tl);
      if (lop.width !== cw || lop.height !== ch) { lop.width = cw; lop.height = ch; }
      // Dựng thân từ mũi lùi về đuôi, từng đốt bằng nhau, chỉ đổi dần góc: thân không thể gãy khúc, phình hay thắt
      const N = Math.max(60, Math.round(c.L / 4)), k0 = vet[0][2], cao = c.H * k0, buoc = (c.L * k0) / N, s = duong.s, P = [], G = []; let j = 0, xa = 0;
      for (let i = 0; i <= N; i++) { // điểm trên vệt bay, cách mũi i đốt
        const s0 = i * buoc; let a = vet[j], e = vet[j + 1], l = 0;
        while (e && (l = Math.hypot(e[0] - a[0], e[1] - a[1])) + xa < s0) { xa += l; j++; a = vet[j]; e = vet[j + 1]; }
        const f = e && l ? (s0 - xa) / l : 0; P.push(e ? [a[0] + (e[0] - a[0]) * f, a[1] + (e[1] - a[1]) * f] : [a[0] - s * (s0 - xa), a[1]]);
      }
      const r1 = Math.max(3, Math.round((cao * 0.4) / buoc)), muot = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
      for (let i = 0; i <= N; i++) { const a = P[Math.max(0, i - r1)], e = P[Math.min(N, i + r1)]; let g = Math.atan2(a[1] - e[1], (a[0] - e[0]) * s); if (i) g += Math.round((G[i - 1] - g) / 6.2832) * 6.2832; G.push(g); } // góc của vệt, 0 = nằm ngang, nối liền qua cả vòng cuộn
      let gd = 0; const nd = Math.round(N * 0.3); for (let i = 0; i <= nd; i++) gd += G[i] / (nd + 1);
      gd = duong.vong ? G[Math.min(N, Math.round(r1 * 0.6))] : gd * (0.65 + 0.35 * muot((Math.abs(gd) - 0.5) / 0.7)); gocDau += Math.round((gd - gocDau) / 6.2832) * 6.2832; gocDau += (gd - gocDau) * (1 - Math.exp(-dt * 9)); gd = gocDau; // đầu ngả theo đường bay nhưng nhẹ hơn, đổi góc từ từ
      const Q = [], toi = buoc / (cao * 0.95); let g0 = gd, px = x, py = y; const d = new Float32Array((N + 1) * 10), ro = (v) => Math.max(0, Math.min(1, v));
      for (let i = 0; i <= N; i++) {
        const q = i / N, w = muot((q - 0.16) / 0.6), dich1 = gd + (G[i] - gd) * w * 0.9 + 0.32 * muot((q - 0.2) / 0.7) * Math.sin(t * 2.3 - q * 6);
        g0 += Math.max(-toi, Math.min(toi, dich1 - g0)); const tx = Math.cos(g0) * s, ty = Math.sin(g0); if (i) { px -= tx * buoc; py -= ty * buoc; } Q.push([px, py, k0]);
        const nx = ty * s * cao, ny = -tx * s * cao, m2 = ro((hien * 1.35 - q) / 0.35) * ro(((1 - tan) * 1.35 - q) / 0.35);
        d.set([px + nx * TAM, py + ny * TAM, 1 - q, 0, m2, px - nx * (1 - TAM), py - ny * (1 - TAM), 1 - q, 1, m2], (N - i) * 10); // xếp từ đuôi lên đầu để đầu nằm trên cùng
      }
      gio.ve(thuAnh(c.ten, c.L * tl * (k0 < 0.75 ? 0.75 : 1.25)), c.ten, d, W, H, t, mo);
      bui.ve(Q, c.H, b * 9, dt, mo * hien * (1 - tan));
    }

    const buoc = (ms) => {
      id = requestAnimationFrame(buoc);
      const dt = Math.min(0.05, (ms - truoc) / 1000 || 0); truoc = ms; const s = r.current, e = khung.current, b = s.bac, bay = viec === 'bay'; if (!e) return;
      const coBay = b >= 2 && !yen;
      if (s.noi || s.truyen) { if (viec !== 'dung') { dich = ''; haCanh(); } bn = null; nha = Math.min(nha, Math.max(56, innerWidth - 260)); cho = 9000; luc = ms; }
      else if (s.ngu) { if (viec === 'dung') { dich = 'ngu'; if (!(coBay && catCanh(b, 'thang'))) haCanh(); } else if (bay && dich !== 'ngu') { dich = 'ngu'; if (duong && !duong.cuoi) chang = ['dap']; } }
      else if (viec === 'ngu' && (cho === 0 || ms - luc > cho)) { if (bn && coBay) { dich = ''; bn = null; if (!catCanh(b, 'thang')) haCanh(); } else haCanh(); }
      else if (viec === 'dung' && ms - luc > cho && !yen && !document.hidden) {
        if (b < 2) { datCho(); luc = ms; cho = 9000; }
        else { dich = Math.random() < 0.8 ? 'ngu' : ''; bn = null; if (!catCanh(b)) luc = ms; }
      }
      if (s.ngu && viec === 'ngu') cho = 0;

      if (viec === 'bay') {
        const c = co6(b); if (!c) return;
        if (an) { if (ms - soat > 700 && !document.hidden) { soat = ms; bn = banner(); if ((bn || ms - an > 1800) && moLop()) { an = 0; vaoChang(c, 'dap'); } } if (an) { if (bui && bui.cv.isConnected) bui.ve(null, 0, 0, dt, 0); return; } }
        if (duong.cuoi && !tan && !duong.vong) { // trang cuộn thì chỗ đậu dời theo, rồng dời theo chỗ đậu
          const o = cho2(), sd = duong.s, [ox, oy] = dauNghi(c, o, sd), le = oy - duong.den, lx = (sd > 0 ? Math.max(ox, -c.H * 0.5 + 40) : Math.min(ox, innerWidth + c.H * 0.5 - 40)) - duong.x1;
          if (Math.abs(le) > 1 || Math.abs(lx) > 30) { if (Math.abs(le) > 260 || (bn && !(bn.b.isConnected && Math.abs(lx) < 60))) { // mất chỗ đậu (trang cuộn đi): tìm chỗ khác phía trước mà bay tới luôn, không có thì bay nhanh ra rồi vòng lại
            if (ms - soat > 600) { soat = ms; bn = banner(); const [nx, ny] = dauNghi(c, cho2(), sd); if ((nx - x) * sd > 160) { vach(c, x, y, nx, ny, duong.k(x), 1, true); datVong(c, x); } else { chang = ['dap']; vach(c, x, y, sd > 0 ? innerWidth + c.L * 1.5 : -c.L * 1.5, y, duong.k(x), 1, false); duong.voi = 1.9; } }
          } else { const f = duong.f; duong.f = (v) => f(v) + le; duong.den = oy; y += le; vet.forEach((v) => { v[1] += le; }); } }
        }
        const con = (duong.x1 - x) * duong.s, V = VAN[b] * (duong.cuoi ? 0.3 + 0.7 * Math.min(1, Math.max(0, con) / 320) : 0.45 + 0.55 * hien) * duong.k(x) ** 0.6 * (duong.voi || 1), doc = (duong.f(x + duong.s * 6) - duong.f(x)) / 6;
        const cu = duong.cuon; if (cu && !duong.vong && (x - cu.x) * duong.s >= 0) { duong.vong = { g: Math.atan2(doc * duong.s, 1), di: 0, x, k: duong.k(x) }; }
        if (duong.vong) { // cuộn tròn: góc xoay đều cho tới hết một vòng thì về đúng chỗ cũ, bay tiếp
          const v = duong.vong, nv = Math.min(6.2832 - v.di, (V * 1.35 * dt) / cu.R), g = v.g - cu.len * (v.di + nv / 2); v.di += nv; x += Math.cos(g) * nv * cu.R * duong.s; y += Math.sin(g) * nv * cu.R;
          if (v.di > 6.283) { x = v.x; y = duong.f(x); duong.vong = duong.cuon = null; vongCuoi = ms; }
        } else if (con > 1.5) { x += Math.min(con, (V * dt) / Math.hypot(1, doc)) * duong.s; y = duong.f(x); }
        huong = duong.s; hien = Math.min(1, hien + dt / 0.9);
        if (Math.hypot(vet[0][0] - x, vet[0][1] - y) > 3) { vet.unshift([x, y, duong.k(x)]); if (vet.length > 1400) vet.length = 1400; }
        if (!duong.cuoi && con <= 1.5) { const k = chang.shift() || 'dap'; if (k === 'dap') { nap(ms); return; } vaoChang(c, k); }
        else if (duong.cuoi && con < 46) { // tới nơi: hình nằm hiện dần trong lúc thân bay thu từ đuôi lên đầu
          tan = Math.min(1, tan + dt / 0.8); if (nay === 'di') dat(dich === 'ngu' ? 'ngu' : '');
          const o = cho2(); e.style.transform = `translate(${o.x - e.offsetWidth / 2}px,${o.y - day()}px)`;
        }
        veBay(b, ms / 1000, dt);
        if (tan >= 1) { const o = cho2(); x = o.x; y = o.y; mo = 0; haCanh(); }
      } else if (lop && lop.isConnected) { mo = 0; gio.ve(thuAnh(HINH_BAY[2], 8), 'bay', null, innerWidth, innerHeight, 0); if (!bui.ve(null, 0, 0, dt, 0)) { lop.remove(); bui.cv.remove(); } } // bụi vàng rơi nốt rồi mới cất lớp vẽ

      if (viec !== 'bay' && coBay && !s.noi && !s.truyen && (bn ? !thayCho() : !daXem)) { if (!daXem) dich = 'ngu'; daXem = true; e.style.transform = 'translate(-999px,0)'; nap(ms); } // chỗ đậu cuộn khỏi màn hình thì tìm chỗ khác; mới mở trang thì bay từ ngoài vào
      if (viec !== 'bay') {
        if (ms / 1000 - soi > 0.5) { soi = ms / 1000; const n = s.noi || bn ? 0 : deChu(x, y + 50, e.offsetWidth); deo = !manNho() && n > (deo ? 0 : 2) ? 1 : 0;
          if (!n) lui = lui && !bn; else if (n > (manNho() ? 0 : 2) && !s.truyen && ms - luc > (manNho() ? 800 : 2500) && ms - soat > (manNho() ? 1500 : 3000)) { soat = ms; if (coBay && banner()) { lui = false; dich = manNho() && !s.ngu && Math.random() < 0.5 ? '' : 'ngu'; if (catCanh(b, 'thang')) return; } else if (manNho()) lui = true; } } // đang đè lên chữ mà có chỗ trống thì bay sang đó
        const o = cho2(), dx = o.x - x; if (b < 2 && !yen && viec === 'dung' && !s.noi) { // trứng: nhảy dọc mép dưới
          y = o.y; const v = Math.max(-VAN[1], Math.min(VAN[1], dx * 1.6)); vx += (v - vx) * (1 - Math.exp(-dt * 4)); x += vx * dt; if (Math.abs(dx) > 6) huong = dx > 0 ? 1 : -1; dat(Math.abs(dx) > 6 ? 'di' : ''); mat.doi(e, !manNho() && Math.abs(dx) > 30, ms, x, y, e.offsetWidth);
        } else { const f = s.noi || yen || (manNho() && !bn) ? 1 - Math.exp(-dt * 7) : 1; x += dx * f; y = o.y; huong = quayVao(x, innerWidth, huong); mat.doi(e, !!deo, ms, x, y, e.offsetWidth); } // lỡ đứng trên chữ thì nép ra sau khung
        e.style.opacity = mat.an ? 0 : 1;
        e.style.transform = `translate(${x - e.offsetWidth / 2}px,${y - day()}px)`; if (than.current) than.current.style.transform = huong === 1 ? '' : `scaleX(${huong})`;
      } else if (than.current) than.current.style.transform = duong && duong.s < 0 ? 'scaleX(-1)' : '';
    };
    const goi = (e) => { daXem = true; if (an) { an = 0; viec = 'dung'; x = LE(r.current.bac); y = day(); } else if (!e.detail || viec === 'bay') return; if (r.current.bac < 2) { datCho(); return; } dich = e.detail === 'ngu' ? 'ngu' : ''; bn = null; catCanh(r.current.bac, dich ? 'thang' : undefined); }; // nút xem thử, chỉ có ở bản thử
    if (window.MOT_THU) addEventListener('mot-lam', goi);
    id = requestAnimationFrame(buoc);
    return () => { removeEventListener('mot-lam', goi); cancelAnimationFrame(id); if (khung.current) { khung.current.style.zIndex = ''; khung.current.style.opacity = 1; } if (lop) { lop.remove(); bui.cv.remove(); } };
  }, [co, khung, than]);
  return act;
}
