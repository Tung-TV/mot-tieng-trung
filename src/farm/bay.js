// Rồng đi lại trên mọi trang: đứng nghỉ ở mép dưới → lượn sóng bay hẳn ra ngoài màn hình → bay ngược lại → về đậu, hoặc nằm ngủ ở chỗ trống.
// Rồng bay phía sau các khung nội dung (lớp nằm dưới trang), chỉ hiện ở phần nền nên không che chữ; từ xa thì nhỏ, lại gần thì to, có bụi vàng theo sau.
// Chỉ quay đầu lúc đã khuất hẳn ngoài mép, nên trên màn hình không bao giờ thấy rồng lật ngửa hay dựng đứng. Thân uốn theo đúng đường mà đầu vừa lượn qua. Bậc Sơ sinh còn trong vỏ trứng nên chỉ nhảy dọc mép dưới.
import { useEffect, useRef, useState } from 'react';
import { taoBui } from './bui.js';
import { taoGio } from './gio.js';
import { anh, coDung, coHinh, thuAnh } from './Rong.jsx';
const BANNER = '.banner,.hero,.rhero,.kc-hero,.cd-hero,[data-banner]';
const DAI = [0, 0, 0.12, 0.14, 0.2, 0.32, 0.53], TOI_THIEU = [0, 0, 112, 130, 188, 278, 372], VAN = [0, 58, 150, 170, 195, 225, 260];
// giữa thân nằm ở đâu trong hình: [ngang, dọc] từ đuôi tới cổ. Nhờ vậy lúc lật người hai mặt thân trùng khít nhau
const TRUC = {
  bay: [[0.083, 0.496], [0.134, 0.548], [0.186, 0.640], [0.248, 0.733], [0.310, 0.764], [0.372, 0.744], [0.433, 0.702], [0.495, 0.671], [0.557, 0.692], [0.609, 0.740]],
  bay3: [[0.096, 0.532], [0.155, 0.580], [0.235, 0.688], [0.335, 0.760], [0.414, 0.760], [0.494, 0.728], [0.574, 0.728], [0.614, 0.744]],
  bay4: [[0.085, 0.515], [0.160, 0.566], [0.235, 0.684], [0.330, 0.719], [0.424, 0.694], [0.518, 0.643], [0.612, 0.653], [0.706, 0.719]],
  nbay5: [[0.05, 0.46], [0.12, 0.475], [0.18, 0.55], [0.25, 0.64], [0.33, 0.68], [0.42, 0.655], [0.5, 0.6], [0.58, 0.62], [0.66, 0.68], [0.74, 0.74]],
  nbay6: [[0.05, 0.57], [0.12, 0.6], [0.18, 0.7], [0.25, 0.765], [0.32, 0.79], [0.4, 0.75], [0.48, 0.67], [0.56, 0.66], [0.64, 0.72], [0.72, 0.79], [0.8, 0.84]],
};
for (const t of Object.keys(TRUC)) TRUC[t + '-ao'] = TRUC[t];
function truc(ten, u) { const p = TRUC[ten]; if (u <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (u < p[i][0]) { const q = (u - p[i - 1][0]) / (p[i][0] - p[i - 1][0]), m = q * q * (3 - 2 * q); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * m; } return p[p.length - 1][1]; }
const LE = (b) => Math.min(innerWidth * 0.3, 76 + Math.max(0, b - 2) * 22); // con lớn đứng xa mép hơn để cuộn mình không bị lẹm
const HINH_BAY = [0, 0, 'bay', 'bay3', 'bay4', 'nbay5', 'nbay6'], NGAN = [1, 1, 1, 1, 1, 0.755, 0.602]; // bậc 5, 6 dùng thân ngắn, đầu vẫn to như cũ
const daiBay = (b) => Math.max(TOI_THIEU[b], innerWidth * DAI[b]);
/** Bề ngang thẻ .ptg của rồng ở bậc b: đứng và bay cùng một cỡ */
export const beNgang = (b, ao) => (b < 2 ? 84 : coDung(b, ao, daiBay(b)));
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
// chỗ đậu ở mép dưới ít che chữ nhất (chừa góc phải cho nút hỗ trợ)
export function choDau(w, le) { let tot = le, it = 99; for (let x = le; x < Math.max(le + 1, innerWidth - 170); x += 36) { const n = deChu(x, innerHeight - 6, w); if (n < it || (n === it && Math.random() < 0.35)) { it = n; tot = x; } } return tot; }
// chỗ (x, y) có phải nền trang không: không có khung, hình hay màu nền nào đè lên
function laNen(x, y) {
  for (const e of document.elementsFromPoint(x, y)) { if (e === document.body || e === document.documentElement) return true; if (e.closest('.ptg,.rong-bay')) continue; if (/^(IMG|VIDEO|CANVAS|BUTTON)$/.test(e.tagName)) return false; const c = getComputedStyle(e); if (c.backgroundImage !== 'none' || !/^(transparent|rgba\(.*, 0\))$/.test(c.backgroundColor)) return false; }
  return true;
}
// bản đồ chỗ bận (chữ, nút, hình, khung) trên màn hình, mỗi ô 30 điểm ảnh
function banDo() {
  const O = 30, m = Math.ceil(innerWidth / O), n = Math.ceil(innerHeight / O), k = new Uint8Array(m * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) k[j * m + i] = coChu(i * O + O / 2, j * O + O / 2) ? 2 : laNen(i * O + O / 2, j * O + O / 2) ? 0 : 1; // 2: chữ, nút; 1: khung
  return (x0, y0, x1, y1, muc = 0) => { if (x0 < 0 || y0 < 0 || x1 > innerWidth || y1 > innerHeight) return false; for (let j = Math.floor(y0 / O); j <= Math.floor((y1 - 1) / O); j++) for (let i = Math.floor(x0 / O); i <= Math.floor((x1 - 1) / O); i++) if (k[j * m + i] > muc) return false; return true; };
}
/** Chỗ ngủ rộng w cao h, cả bề cao `cao` không được chạm chữ (chạm viền khung thì được): trên nóc banner → trên nóc một khung → khoảng trống bất kỳ. Trả về { b, x, dy } tính từ góc trên trái của b */
export function nocBanner(w, h, cao = h * 0.8) {
  const bd = banDo(), trong = (x0, y0, x1, y1) => bd(x0, y0, x1, y1) && bd(x0, y1 - cao, x1, y1, 1), ngau = (ds) => ds[Math.floor(Math.random() * ds.length)];
  const noc = (ds) => { const kq = []; for (const b of ds) { const q = b.getBoundingClientRect(); if (q.width < 200 || q.height < 60 || q.top < h * 0.8 + 60 || q.top > innerHeight - 90) continue; for (let x = Math.min(innerWidth - 20, q.right) - w / 2 - 8; x > Math.max(50, q.left) + w / 2; x -= 24) if (trong(x - w / 2, q.top - h * 0.8, x + w / 2, q.top - 4)) { kq.push({ b, x: x - q.left, dy: 0 }); break; } } return kq; };
  const a = noc(document.querySelectorAll(BANNER)); if (a.length) return a[0];
  const khung = [...document.querySelectorAll('#root *')].filter((e) => { if (e.closest('.ptg') || e.offsetWidth < 200 || e.offsetHeight < 60) return false; const q = e.getBoundingClientRect(); if (q.top < 90 || q.top > innerHeight - 90) return false; const c = getComputedStyle(e); return parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== 'none' && c.position !== 'fixed'; });
  const d = noc(khung); if (d.length) return ngau(d);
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
    let soi = 0, viec = 'dung', luc = performance.now(), cho = 7000, nay = null, nha = 60, bn = null, dich = '', vet = [], mo = 0, chang = [], duong = null, hien = 0, tan = 0, an = 0, soat = 0; // an: lúc bắt đầu nấp ngoài màn hình để chờ có chỗ trống
    const dat = (a) => { if (a !== nay) { nay = a; setAct(a); } };
    const banner = () => { const e = khung.current, w = e ? e.offsetWidth : 90; const n = w * (r.current.bac > 4 ? 1.45 : 1.15); return nocBanner(n, w * 0.95, w * 0.86) || nocBanner(n * 0.92, w * 0.66, w * 0.86); };
    const day = () => innerHeight - 56;
    let daXem = false; const thayCho = () => { if (!bn.b.isConnected) return false; const t = bn.b.getBoundingClientRect().top + bn.dy; return t > 20 && t < innerHeight; };
    const cho2 = () => { // chỗ nghỉ: trên banner, hoặc mép dưới
      if (bn && bn.b.isConnected) { const q = bn.b.getBoundingClientRect(); if (q.top + bn.dy > 20 && q.top + bn.dy < innerHeight) return { x: q.left + bn.x, y: q.top + bn.dy - 46 }; } // nằm trên nóc, chân chạm mép trên
      return { x: Math.max(LE(r.current.bac), viec === 'ngu' || dich === 'ngu' ? 0 : nha), y: day() };
    };
    const co6 = (b) => { const ten = coHinh(HINH_BAY[b] + (r.current.ao ? '-ao' : '')), im = anh(ten), L = daiBay(b) * NGAN[b]; return im.complete && im.naturalWidth ? { ten, L, H: (L * im.naturalHeight) / im.naturalWidth } : null; };
    const datCho = () => { nha = choDau(khung.current ? khung.current.offsetWidth : 90, LE(r.current.bac)); };

    // Một chặng bay ngang: y = đường nền uốn từ độ cao đầu tới độ cao cuối, cộng sóng lượn; cỡ đổi từ k0 (xa) tới k1 (gần). Luôn tiến về một phía nên đầu không bao giờ dựng đứng
    function vach(c, x0, y0, x1, y1, k0, k1, cuoi) {
      const s = x1 > x0 ? 1 : -1, D = Math.abs(x1 - x0), K = 6.283 / Math.max(250, c.L * 1.05), A = c.H * 0.4, em = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, k = (x) => k0 + (k1 - k0) * em(((x - x0) * s) / D);
      duong = { s, x1, cuoi, k, den: cuoi ? y1 : 0, f: (x) => { const d = Math.max(0, (x - x0) * s), q = Math.min(1, d / D); return y0 + (y1 - y0) * em(q) + A * k(x) * Math.sin(d * K) * em(d / 260) * (cuoi ? em((D - d) / 340) : 1); } };
    }
    // độ cao bay ngang lộ ra nhiều nền trống nhất (phần còn lại khuất sau các khung)
    const tang = (c, tu, gan) => { const m = c.H * 0.7, duoi = Math.max(m, innerHeight - c.H * 0.5); let tot = tu, it = 1e9; for (let i = 0; i <= 14; i++) { const y = m + ((duoi - m) * i) / 14; if (Math.abs(y - tu) > gan) continue; let n = Math.random() * 1.5; for (let j = 0; j < 12; j++) for (const d of [-0.25, 0.2]) { const px = (innerWidth * (j + 0.5)) / 12, py = y + d * c.H; if (!laNen(px, py)) n += 1; else if (coChu(px, py)) n += 0.4; } if (n < it) { it = n; tot = y; } } return tot; };
    const dauNghi = (c, o) => [o.x + c.H * 0.35, o.y + 46 - c.H * 0.45]; // đầu rồng dừng ở đâu khi đậu
    function vaoChang(c, v) { // rồng đang khuất ngoài mép: vào lại từ bên kia
      const w = innerWidth;
      if (v === 'ngang') { const y0 = tang(c, 0, 1e9), y1 = tang(c, y0, w * 0.2); x = w + c.H * 0.3; y = y0; vach(c, x, y0, -c.L * 1.5, y1, 0.42, 1.35, false); }
      else { if (!bn) { dich = ''; datCho(); } const [x1, y1] = dauNghi(c, cho2()); x = -c.H * 0.5; y = Math.max(c.H * 0.7, y1 - Math.min(innerHeight * 0.3, Math.abs(x1 - x) * 0.3)); vach(c, x, y, Math.max(x1, x + 40), y1, x1 > w * 0.35 ? 0.5 : 0.8, 1, true); }
      const k0 = duong.k(x); vet = [[x, y, k0], [x - duong.s * c.L * 2, y, k0]];
    }
    function catCanh(b, d) { // bay lên từ chỗ đang đậu, luôn hướng sang phải cho khớp hình đứng
      const c = co6(b); if (!c || !moLop()) return false;
      [x, y] = dauNghi(c, { x, y }); vet = []; for (let q = 0; q < c.L * 1.3; q += 5) vet.push([x - q, y + c.H * 0.16 * Math.sin((q * 6.283) / (c.L * 0.55)) * Math.min(1, q / 90), 1]);
      vach(c, x, y, innerWidth + c.L * 1.5, tang(c, y, Math.max(90, (innerWidth - x) * 0.4)), 1, 1.35, false);
      chang = d === 'thang' ? ['dap'] : ['ngang', 'dap']; viec = 'bay'; mo = 1; hien = 0; tan = 0; khung.current.style.opacity = 1; dat('di'); return true;
    }
    // nấp ngoài màn hình: 3 giây tìm chỗ trống một lần, quá 25 giây không có thì đành về mép dưới
    function nap(ms) { an = ms; soat = ms - 2600; bn = null; duong = null; hien = 1; tan = 0; mo = 1; viec = 'bay'; dat('di'); }
    function haCanh() { an = 0; viec = dich === 'ngu' ? 'ngu' : 'dung'; luc = performance.now(); cho = viec === 'ngu' ? 40000 : 25000 + Math.random() * 15000; dich = ''; duong = null; hien = tan = 0; dat(viec === 'ngu' ? 'ngu' : ''); huong = 1; }

    function veBay(b, t, dt) {
      const c = co6(b); if (!c) return; const tl = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, cw = Math.round(W * tl), ch = Math.round(H * tl);
      if (lop.width !== cw || lop.height !== ch) { lop.width = cw; lop.height = ch; }
      const N = Math.max(60, Math.round(c.L / 4)), P = [], dau = c.H * 0.8, k0 = vet[0][2]; let j = 0, xa = 0, s0 = 0, kq = k0;
      for (let i = 0; i <= N; i++) { // lấy điểm trên vệt, cách đầu một quãng s0. Khúc nào bay qua lúc còn ở xa thì vẫn nhỏ
        if (i) s0 += (c.L / N) * kq; let a = vet[j], e = vet[j + 1], l = 0;
        while (e && (l = Math.hypot(e[0] - a[0], e[1] - a[1])) + xa < s0) { xa += l; j++; a = vet[j]; e = vet[j + 1]; }
        const f = e && l ? (s0 - xa) / l : 0; P.push(e ? [a[0] + (e[0] - a[0]) * f, a[1] + (e[1] - a[1]) * f, a[2] + (e[2] - a[2]) * f] : [...a]); kq = P[i][2];
      }
      const buoc = c.L / N, huongTai = (Q, i, n) => { const a = Q[Math.max(0, i - n)], e = Q[Math.min(N, i + n)], l = Math.hypot(a[0] - e[0], a[1] - e[1]) || 1; return [(a[0] - e[0]) / l, (a[1] - e[1]) / l]; };
      const rong = Math.max(2, Math.round((c.H * 0.22) / buoc)), co = Math.min(N - 1, Math.round(dau / buoc));
      // sóng bơi: gần như không có ở đầu, mềm dần về đuôi
      const Q = P.map((p, i) => { const q = i / N, [tx, ty] = huongTai(P, i, rong), A = c.H * 0.24 * p[2] * Math.min(1, Math.max(0, (i - co * 0.6) / (N * 0.8))), k = (6.28 * c.L) / (c.H * 3.6), n = A * (Math.sin(t * 2.5 - q * k) + 0.3 * Math.sin(t * 1.5 - q * k * 0.6 + 1)); return [p[0] + ty * n, p[1] - tx * n, p[2]]; });
      const cx = Q[co][0], cy = Q[co][1], hx = Q[0][0] - cx, hy = (Q[0][1] - cy) * 0.6, hl = Math.hypot(hx, hy) || 1, dx = hx / hl, dy = hy / hl, s = duong.s;
      const d = new Float32Array((N + 1) * 10); let o = 0;
      for (let i = N; i >= 0; i--) { // vẽ từ đuôi lên đầu để đầu nằm trên cùng
        let px, py, tx, ty;
        if (i <= co) { px = cx + dx * (co - i) * buoc * k0; py = cy + dy * (co - i) * buoc * k0; tx = dx; ty = dy; } // đầu và ngực là khối cứng, không bị kéo méo
        else { [px, py] = Q[i]; [tx, ty] = huongTai(Q, i, rong); const m = Math.min(1, (i - co) / (co * 0.7)); tx = dx + (tx - dx) * m; ty = dy + (ty - dy) * m; const n = Math.hypot(tx, ty) || 1; tx /= n; ty /= n; }
        const cao = c.H * (i <= co ? k0 : Q[i][2]), nx = ty * s * cao, ny = -tx * s * cao, u = 1 - i / N, T = truc(c.ten, u), q = i / N, ro = (v) => Math.max(0, Math.min(1, v)), m2 = ro((hien * 1.35 - q) / 0.35) * ro(((1 - tan) * 1.35 - q) / 0.35);
        d.set([px + nx * T, py + ny * T, u, 0, m2, px - nx * (1 - T), py - ny * (1 - T), u, 1, m2], o); o += 10;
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
        if (an) { if (ms - soat > 3000 && !document.hidden) { soat = ms; bn = banner(); if ((bn || ms - an > 25000) && moLop()) { an = 0; vaoChang(c, 'dap'); } } if (an) { if (bui && bui.cv.isConnected) bui.ve(null, 0, 0, dt, 0); return; } }
        if (duong.cuoi && !tan) { // trang cuộn thì chỗ đậu dời theo, rồng dời theo chỗ đậu
          const o = cho2(), [ox, oy] = dauNghi(c, o), le = oy - duong.den, lx = Math.max(ox, -c.H * 0.5 + 40) - duong.x1;
          if (Math.abs(le) > 1 || Math.abs(lx) > 30) { if (Math.abs(le) > 260 || (bn && !(bn.b.isConnected && Math.abs(lx) < 60))) { chang = ['dap']; vach(c, x, y, innerWidth + c.L * 1.5, y, duong.k(x), 1.2, false); } else { const f = duong.f; duong.f = (v) => f(v) + le; duong.den = oy; y += le; vet.forEach((v) => { v[1] += le; }); } }
        }
        const con = (duong.x1 - x) * duong.s, V = VAN[b] * (duong.cuoi ? 0.3 + 0.7 * Math.min(1, Math.max(0, con) / 320) : 0.45 + 0.55 * hien) * duong.k(x) ** 0.6, doc = (duong.f(x + duong.s * 6) - duong.f(x)) / 6;
        if (con > 1.5) { x += Math.min(con, (V * dt) / Math.hypot(1, doc)) * duong.s; y = duong.f(x); }
        huong = duong.s; hien = Math.min(1, hien + dt / 0.9);
        if (Math.hypot(vet[0][0] - x, vet[0][1] - y) > 3) { vet.unshift([x, y, duong.k(x)]); if (vet.length > 1400) vet.length = 1400; }
        if (!duong.cuoi && con <= 1.5) { const k = chang.shift() || 'dap'; if (k === 'dap') nap(ms); else vaoChang(c, k); }
        else if (duong.cuoi && con < 46) { // tới nơi: hình nằm hiện dần trong lúc thân bay thu từ đuôi lên đầu
          tan = Math.min(1, tan + dt / 0.8); if (nay === 'di') dat(dich === 'ngu' ? 'ngu' : '');
          const o = cho2(); e.style.transform = `translate(${o.x - e.offsetWidth / 2}px,${o.y - day()}px)`;
        }
        veBay(b, ms / 1000, dt);
        if (tan >= 1) { const o = cho2(); x = o.x; y = o.y; mo = 0; haCanh(); }
      } else if (lop && lop.isConnected) { mo = 0; gio.ve(thuAnh(HINH_BAY[2], 8), 'bay', null, innerWidth, innerHeight, 0); if (!bui.ve(null, 0, 0, dt, 0)) { lop.remove(); bui.cv.remove(); } } // bụi vàng rơi nốt rồi mới cất lớp vẽ

      if (viec !== 'bay' && coBay && !s.noi && !s.truyen && (bn ? !thayCho() : !daXem)) { if (!daXem) dich = 'ngu'; daXem = true; e.style.transform = 'translate(-999px,0)'; nap(ms); } // chỗ đậu cuộn khỏi màn hình thì tìm chỗ khác; mới mở trang thì bay từ ngoài vào
      if (viec !== 'bay') {
        if (ms / 1000 - soi > 0.5) { soi = ms / 1000; const n = s.noi || bn ? 0 : deChu(x, y + 50, e.offsetWidth); e.style.opacity = n > 2 ? 0.45 : 1; } // lỡ đứng trên chữ thì mờ bớt
        const o = cho2(), dx = o.x - x; if (b < 2 && !yen && viec === 'dung' && !s.noi) { // trứng: nhảy dọc mép dưới
          y = o.y; const v = Math.max(-VAN[1], Math.min(VAN[1], dx * 1.6)); vx += (v - vx) * (1 - Math.exp(-dt * 4)); x += vx * dt; if (Math.abs(dx) > 6) huong = dx > 0 ? 1 : -1; dat(Math.abs(dx) > 6 ? 'di' : '');
        } else { const f = s.noi || yen ? 1 - Math.exp(-dt * 7) : 1; x += dx * f; y = o.y; huong = 1; }
        e.style.transform = `translate(${x - e.offsetWidth / 2}px,${y - day()}px)`; if (than.current) than.current.style.transform = huong === 1 ? '' : `scaleX(${huong})`;
      } else if (than.current) than.current.style.transform = '';
    };
    const goi = (e) => { daXem = true; if (an) { an = 0; x = LE(r.current.bac); y = day(); } else if (!e.detail || viec === 'bay') return; if (r.current.bac < 2) { datCho(); return; } dich = e.detail === 'ngu' ? 'ngu' : ''; bn = null; catCanh(r.current.bac, dich ? 'thang' : undefined); }; // nút xem thử, chỉ có ở bản thử
    if (window.MOT_THU) addEventListener('mot-lam', goi);
    id = requestAnimationFrame(buoc);
    return () => { removeEventListener('mot-lam', goi); cancelAnimationFrame(id); if (lop) { lop.remove(); bui.cv.remove(); } };
  }, [co, khung, than]);
  return act;
}
