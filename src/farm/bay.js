// Rồng đi lại trên mọi trang: đứng nghỉ ở mép dưới → bay lượn một vòng quanh khung màn hình → đôi khi cuộn mình ngủ trên banner.
// Khi bay, thân rồng uốn theo đúng đường mà đầu vừa lượn qua. Bậc Sơ sinh còn trong vỏ trứng nên chỉ nhảy dọc mép dưới.
import { useEffect, useRef, useState } from 'react';
import { taoGio } from './gio.js';
import { anh, coDung, coHinh, thuAnh } from './Rong.jsx';
const BANNER = '.banner,.hero,.rhero,.kc-hero,.cd-hero,[data-banner]';
const DAI = [0, 0, 0.12, 0.14, 0.2, 0.32, 0.53], TOI_THIEU = [0, 0, 112, 130, 188, 278, 372], VAN = [0, 58, 150, 170, 195, 225, 260];
// giữa thân nằm ở đâu trong hình: [ngang, dọc] từ đuôi tới cổ. Nhờ vậy lúc lật người hai mặt thân trùng khít nhau
const TRUC = {
  bay: [[0.083, 0.496], [0.134, 0.548], [0.186, 0.640], [0.248, 0.733], [0.310, 0.764], [0.372, 0.744], [0.433, 0.702], [0.495, 0.671], [0.557, 0.692], [0.609, 0.740]],
  bay3: [[0.096, 0.532], [0.155, 0.580], [0.235, 0.688], [0.335, 0.760], [0.414, 0.760], [0.494, 0.728], [0.574, 0.728], [0.614, 0.744]],
  bay4: [[0.085, 0.515], [0.160, 0.566], [0.235, 0.684], [0.330, 0.719], [0.424, 0.694], [0.518, 0.643], [0.612, 0.653], [0.706, 0.719]],
  bay5: [[0.054, 0.441], [0.117, 0.479], [0.156, 0.550], [0.220, 0.654], [0.284, 0.682], [0.347, 0.654], [0.411, 0.597], [0.475, 0.550], [0.539, 0.559], [0.603, 0.607], [0.667, 0.654], [0.731, 0.701], [0.788, 0.730]],
  bay6: [[0.048, 0.570], [0.094, 0.618], [0.141, 0.729], [0.188, 0.754], [0.234, 0.715], [0.281, 0.657], [0.328, 0.609], [0.374, 0.633], [0.421, 0.696], [0.468, 0.754], [0.514, 0.787], [0.561, 0.802], [0.608, 0.787], [0.655, 0.729], [0.701, 0.667], [0.748, 0.647], [0.795, 0.696], [0.841, 0.768]],
};
for (const t of Object.keys(TRUC)) TRUC[t + '-ao'] = TRUC[t];
function truc(ten, u) { const p = TRUC[ten]; if (u <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (u < p[i][0]) { const q = (u - p[i - 1][0]) / (p[i][0] - p[i - 1][0]), m = q * q * (3 - 2 * q); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * m; } return p[p.length - 1][1]; }
const LE = (b) => Math.min(innerWidth * 0.3, 76 + Math.max(0, b - 2) * 22); // con lớn đứng xa mép hơn để cuộn mình không bị lẹm
const daiBay = (b) => Math.max(TOI_THIEU[b], innerWidth * DAI[b]);
/** Bề ngang thẻ .ptg của rồng ở bậc b: đứng và bay cùng một cỡ */
export const beNgang = (b, ao) => (b < 2 ? 84 : coDung(b, ao, daiBay(b)));
let lop = null, gio;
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
// chỗ nằm trên nóc banner: dò từ phải sang, lấy chỗ trống không đè lên chữ, nút nào
export function nocBanner(w, h) {
  for (const b of document.querySelectorAll(BANNER)) {
    const q = b.getBoundingClientRect(); if (q.width < 200 || q.top < h * 0.8 || q.top > innerHeight - 90) continue;
    for (let x = Math.min(innerWidth, q.right) - w / 2 - 12; x > q.left + w / 2; x -= 24) {
      let trong = true; for (let i = -2; trong && i <= 2; i++) for (let j = 0; trong && j < 4; j++) trong = !coChu(x + (i * w) / 4.4, q.top - 8 - (j * h) / 3.6);
      if (trong) return { b, x: x - q.left };
    }
  }
  return null;
}
function moLop() {
  if (gio === undefined) { lop = document.createElement('canvas'); lop.className = 'rong-bay'; lop.setAttribute('aria-hidden', 'true'); gio = taoGio(lop); }
  if (!gio || gio.hong) return false; if (!lop.isConnected) document.body.appendChild(lop); return true;
}

/** Trả về '' (đứng) | 'di' (đang bay, đang nhảy) | 'ngu'. khung = thẻ ngoài (vị trí), than = thẻ trong */
export function useBay(khung, than, tt) {
  const [act, setAct] = useState(''), r = useRef(tt); r.current = tt;
  const { co } = tt;
  useEffect(() => {
    if (!co) { setAct(''); return undefined; }
    const yen = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let id, truoc = 0, x = 60, y = innerHeight - 56, vx = 0, vy = 0, lat = 1, huong = 1;
    let cheChu = 1, cheMuon = 1, soi = 0, viec = 'dung', luc = performance.now(), cho = 7000, nay = null, nha = 60, bn = null, dich = '', diem = [], vet = [], mo = 0, cuon = null;
    const dat = (a) => { if (a !== nay) { nay = a; setAct(a); } };
    const banner = () => { const e = khung.current, w = e ? e.offsetWidth : 90; return nocBanner(w * (r.current.bac > 4 ? 1.45 : 1.15), w * 0.95); };
    const day = () => innerHeight - 56;
    const cho2 = () => { // chỗ nghỉ: trên banner, hoặc mép dưới
      if (bn && bn.b.isConnected) { const q = bn.b.getBoundingClientRect(); if (q.top > 20 && q.top < innerHeight) return { x: q.left + bn.x, y: q.top - 46 }; } // nằm trên nóc, chân chạm mép trên
      return { x: Math.max(LE(r.current.bac), viec === 'ngu' || dich === 'ngu' ? 0 : nha), y: day() };
    };
    const co6 = (b) => { const ten = coHinh((b === 2 ? 'bay' : 'bay' + b) + (r.current.ao ? '-ao' : '')), im = anh(ten), L = daiBay(b); return im.complete && im.naturalWidth ? { ten, L, H: (L * im.naturalHeight) / im.naturalWidth } : null; };
    const datCho = () => { nha = choDau(khung.current ? khung.current.offsetWidth : 90, LE(r.current.bac)); };

    function catCanh(b, d) {
      const c = co6(b); if (!c || !moLop()) return false;
      const w = innerWidth, h = innerHeight, m = Math.max(44, c.H * 0.78), n = Math.min(w * 0.3, m + c.H * 0.25), v = [[w - n, h - m], [w - n, m], [n, m], [n, h - m * 1.3]], phai = x < w / 2;
      diem = d === 'thang' ? [] : phai ? v : [v[3], v[2], v[1], v[0]];
      // xuất phát từ tư thế cuộn tròn rồi duỗi dần ra
      const s = phai ? 1 : -1, R = Math.max(24, c.H * 0.5); huong = lat = s; vet = [];
      const cy = y - R + 14; let g = 0, xa = 0;
      while (xa < c.L * 1.25) { const q = R * (1 + (0.16 * g) / 6.28); vet.push([x + s * -Math.sin(g) * q, cy + Math.cos(g) * q, s]); g += 5 / q; xa += 5; }
      y = cy + R; vet[0] = [x, y, s]; vx = s * 40; vy = 0; viec = 'bay'; cuon = null; mo = 0; khung.current.style.opacity = 1; dat('di'); return true;
    }
    function haCanh() { viec = dich === 'ngu' ? 'ngu' : 'dung'; luc = performance.now(); cho = viec === 'ngu' ? 40000 : 25000 + Math.random() * 15000; dich = ''; cuon = null; dat(viec === 'ngu' ? 'ngu' : ''); lat = huong = 1; }

    function veBay(b, t) {
      const c = co6(b); if (!c) return; const tl = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, cw = Math.round(W * tl), ch = Math.round(H * tl);
      if (lop.width !== cw || lop.height !== ch) { lop.width = cw; lop.height = ch; }
      const N = Math.max(60, Math.round(c.L / 4)), P = [], dau = c.H * 0.8; let j = 0, xa = 0;
      for (let i = 0; i <= N; i++) { // lấy điểm trên vệt, cách đầu một quãng s
        const s = (i / N) * c.L; let a = vet[j], e = vet[j + 1], l = 0;
        while (e && (l = Math.hypot(e[0] - a[0], e[1] - a[1])) + xa < s) { xa += l; j++; a = vet[j]; e = vet[j + 1]; }
        const f = e && l ? (s - xa) / l : 0; P.push(e ? [a[0] + (e[0] - a[0]) * f, a[1] + (e[1] - a[1]) * f, a[2] + (e[2] - a[2]) * f] : [...a]);
      }
      const buoc = c.L / N, huongTai = (Q, i, n) => { const a = Q[Math.max(0, i - n)], e = Q[Math.min(N, i + n)], l = Math.hypot(a[0] - e[0], a[1] - e[1]) || 1; return [(a[0] - e[0]) / l, (a[1] - e[1]) / l]; };
      const rong = Math.max(2, Math.round((c.H * 0.22) / buoc)), co = Math.min(N - 1, Math.round(dau / buoc));
      // sóng bơi: gần như không có ở đầu, mềm dần về đuôi
      const Q = P.map((p, i) => { const q = i / N, [tx, ty] = huongTai(P, i, rong), A = c.H * 0.15 * Math.min(1, Math.max(0, (i - co * 0.6) / (N * 0.8))), k = (6.28 * c.L) / (c.H * 3.6), n = A * (Math.sin(t * 2.5 - q * k) + 0.3 * Math.sin(t * 1.5 - q * k * 0.6 + 1)); return [p[0] + ty * n, p[1] - tx * n, p[2]]; });
      const cx = Q[co][0], cy = Q[co][1], hx = Q[0][0] - cx, hy = Q[0][1] - cy, hl = Math.hypot(hx, hy) || 1, dx = hx / hl, dy = hy / hl, dl = Q[Math.round(co * 0.5)][2];
      // hai lớp: lưng ở trên và lưng ở dưới. Chỗ đang lật người thì hai lớp hoà vào nhau như lăn mình
      const bac2 = Q.some((q) => q[2] < 0.999), bac1 = Q.some((q) => q[2] > -0.999), lops = [...(bac2 ? [-1] : []), ...(bac1 ? [1] : [])], d = new Float32Array(lops.length * (N + 1) * 10 + (lops.length - 1) * 10); let o = 0;
      lops.forEach((dau2, thu) => {
        for (let i = N; i >= 0; i--) { // vẽ từ đuôi lên đầu để đầu nằm trên cùng
          let px, py, tx, ty, m = 0; const l = Q[i][2];
          if (i <= co) { px = cx + dx * (co - i) * buoc; py = cy + dy * (co - i) * buoc; tx = dx; ty = dy; } // đầu và ngực là khối cứng, không bị kéo méo
          else { [px, py] = Q[i]; [tx, ty] = huongTai(Q, i, rong); m = Math.min(1, (i - co) / (co * 0.7)); tx = dx + (tx - dx) * m; ty = dy + (ty - dy) * m; const n = Math.hypot(tx, ty) || 1; tx /= n; ty /= n; }
          const g = Math.min(1, Math.max(0, 1 + dau2 * l)), gd = Math.min(1, Math.max(0, 1 + dau2 * dl)), em = (v) => v * v * (3 - 2 * v), mo2 = em(gd) * (1 - m) + em(g) * m, co2 = dau2; // không bóp dẹt, chỉ hoà hai mặt
          const nx = ty * co2 * c.H, ny = -tx * co2 * c.H, u = 1 - i / N, T = truc(c.ten, u), v = [px + nx * T, py + ny * T, u, 0, mo2, px - nx * (1 - T), py - ny * (1 - T), u, 1, mo2];
          if (thu && i === N) { d.set(d.subarray(o - 5, o), o); d.set(v.slice(0, 5), o + 5); o += 10; } // nối hai dải bằng tam giác rỗng
          d.set(v, o); o += 10;
        }
      });
      // đang bay ngang chữ thì mờ bớt để vẫn đọc được
      if (t - soi > 0.18) { soi = t; let n = 0; for (let i = 0; i <= N; i += Math.ceil(N / 14)) if (coChu(Q[i][0], Q[i][1])) n++; cheMuon = n > 1 ? 0.42 : 1; }
      cheChu += (cheMuon - cheChu) * 0.07;
      gio.ve(thuAnh(c.ten, c.L * tl), c.ten, d, W, H, t, mo * cheChu);
    }

    const buoc = (ms) => {
      id = requestAnimationFrame(buoc);
      const dt = Math.min(0.05, (ms - truoc) / 1000 || 0); truoc = ms; const s = r.current, e = khung.current, b = s.bac, bay = viec === 'bay'; if (!e) return;
      const coBay = b >= 2 && !yen;
      if (s.noi || s.truyen) { if (viec !== 'dung') { dich = ''; bn = null; haCanh(); } nha = Math.min(nha, Math.max(56, innerWidth - 260)); cho = 9000; luc = ms; }
      else if (s.ngu) { if (viec === 'dung') { bn = coBay ? banner() : null; dich = 'ngu'; if (!(bn && catCanh(b, 'thang'))) haCanh(); } else if (bay && dich !== 'ngu') { dich = 'ngu'; bn = banner(); diem = []; } }
      else if (viec === 'ngu' && (cho === 0 || ms - luc > cho)) { if (bn && coBay) { dich = ''; bn = null; if (!catCanh(b, 'thang')) haCanh(); } else haCanh(); }
      else if (viec === 'dung' && ms - luc > cho && !yen && !document.hidden) {
        if (b < 2) { datCho(); luc = ms; cho = 9000; }
        else { dich = Math.random() < 0.55 ? 'ngu' : ''; bn = null; if (!catCanh(b)) luc = ms; }
      }
      if (s.ngu && viec === 'ngu') cho = 0;

      if (viec === 'bay') {
        const c = co6(b), V = VAN[b], H = c ? c.H : 80, R = Math.max(24, H * 0.5); let gx, gy;
        if (diem.length) { [gx, gy] = diem[0]; if (Math.hypot(gx - x, gy - y) < Math.max(80, V * 0.72)) { diem.shift(); if (!diem.length) { if (dich === 'ngu') { bn = banner(); if (!bn) dich = ''; } datCho(); } } }
        else { // về chỗ nghỉ: lượn vòng cuộn mình lại rồi mới đáp
          const o = cho2(), ox = o.x, oy = o.y - R + 14;
          if (!cuon && Math.hypot(ox - x, oy - y) < R * 1.9) cuon = { luc: ms, g: Math.atan2(y - oy, x - ox), s: vx > 0 ? -1 : 1 };
          if (cuon) { const g = Math.atan2(y - oy, x - ox) + cuon.s * 0.75; gx = ox + Math.cos(g) * R; gy = oy + Math.sin(g) * R; } else { gx = ox; gy = oy; }
        }
        const nhip = 0.3 * Math.sin(ms / 780) * (diem.length ? 1 : 0), a = Math.atan2(gy - y, gx - x) + nhip, vt = cuon ? Math.max(70, V * 0.75) : V, e1 = 1 - Math.exp(-dt * (cuon ? 6 : 1.9));
        vx += (Math.cos(a) * vt - vx) * e1; vy += (Math.sin(a) * vt - vy) * e1; x += vx * dt; y += vy * dt;
        if (!cuon && Math.abs(vx) > V * 0.13) huong = vx > 0 ? 1 : -1; lat += (huong - lat) * (1 - Math.exp(-dt * 13)); // lật người nhanh gọn
        if (Math.hypot(vet[0][0] - x, vet[0][1] - y) > 3) { vet.unshift([x, y, lat]); if (vet.length > 1400) vet.length = 1400; } else if (vet.length > 1) vet[0] = [x, y, lat];
        const het = cuon && ms - cuon.luc > Math.min(3200, ((c ? c.L : 150) * 700) / vt);
        mo += ((het ? 0 : 1) - mo) * (1 - Math.exp(-dt * (het ? 9 : 6)));
        if (het && nay === 'di') { const o = cho2(); dat(dich === 'ngu' ? 'ngu' : ''); e.style.transform = `translate(${o.x - e.offsetWidth / 2}px,${o.y - day()}px)`; } // hình đứng hiện dần trong lúc hình bay tan đi
        veBay(b, ms / 1000);
        if (het && mo < 0.03) { const o = cho2(); x = o.x; y = o.y; mo = 0; haCanh(); }
      } else if (mo > 0.01 && lop) { mo *= 1 - Math.min(1, dt * 9); veBay(b, ms / 1000); }
      else if (lop && lop.isConnected) { mo = 0; lop.remove(); }

      if (viec !== 'bay') {
        if (ms / 1000 - soi > 0.5) { soi = ms / 1000; const n = s.noi || (viec === 'ngu' && bn) ? 0 : deChu(x, y + 50, e.offsetWidth); e.style.opacity = n > 2 ? 0.45 : 1; } // lỡ đứng trên chữ thì mờ bớt
        const o = cho2(), dx = o.x - x; if (b < 2 && !yen && viec === 'dung' && !s.noi) { // trứng: nhảy dọc mép dưới
          y = o.y; const v = Math.max(-VAN[1], Math.min(VAN[1], dx * 1.6)); vx += (v - vx) * (1 - Math.exp(-dt * 4)); x += vx * dt; if (Math.abs(dx) > 6) huong = dx > 0 ? 1 : -1; dat(Math.abs(dx) > 6 ? 'di' : '');
        } else { const f = s.noi || yen ? 1 - Math.exp(-dt * 7) : 1; x += dx * f; y = o.y; huong = 1; }
        lat = huong; // quay mặt gọn, không bóp hình
        e.style.transform = `translate(${x - e.offsetWidth / 2}px,${y - day()}px)`; if (than.current) than.current.style.transform = lat === 1 ? '' : `scaleX(${lat})`;
      } else if (than.current) than.current.style.transform = '';
    };
    const goi = (e) => { if (!e.detail || viec === 'bay') return; if (r.current.bac < 2) { datCho(); return; } dich = e.detail === 'ngu' ? 'ngu' : ''; bn = dich ? banner() : null; catCanh(r.current.bac, dich ? 'thang' : undefined); }; // nút xem thử, chỉ có ở bản thử
    if (window.MOT_THU) addEventListener('mot-lam', goi);
    id = requestAnimationFrame(buoc);
    return () => { removeEventListener('mot-lam', goi); cancelAnimationFrame(id); if (lop) lop.remove(); };
  }, [co, khung, than]);
  return act;
}
