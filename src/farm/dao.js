// Linh thú (s.canh) nghỉ chân thì gọi hoạt cảnh riêng; s.phi = chạy dưới đất nên không nghiêng người như bay.
// Thú cưng đi dạo trong nông trại: nhảy hoặc bay dọc lối đá, tới một chỗ thì nghỉ rồi đi tiếp.
import { useEffect, useRef, useState } from 'react';
import { loiDi } from './scene.js';
/** Đứng yên thì quay mặt vào giữa: ở nửa trái nhìn sang phải, ở nửa phải nhìn sang trái. Sát giữa thì giữ hướng cũ cho khỏi lật qua lật lại */
export const quayVao = (x, rong, cu) => (Math.abs(x - rong / 2) < 24 ? cu : x < rong / 2 ? 1 : -1);
export const NHAY = 1.5, TREN = 0.72; // số bước nhảy mỗi giây, phần thời gian ở trên không (Rong.jsx vẽ theo cùng nhịp)

/** Đường đi ngắn nhất giữa hai điểm trên lối đá */
function duong(noi, tu, den) {
  const truoc = { [tu]: tu }, q = [tu];
  while (q.length) { const a = q.shift(); if (a === den) break; for (const [x, y] of noi) { const k = x === a ? y : y === a ? x : -1; if (k >= 0 && !(k in truoc)) { truoc[k] = a; q.push(k); } } }
  const kq = []; for (let k = den; k !== tu; k = truoc[k]) kq.unshift(k); return kq;
}

/** khung = thẻ di chuyển, lat = thẻ quay mặt. tt.chay = chỉ nhảy, không bay (thỏ). Trả về '' (đứng nghỉ) | 'tung' (nhảy) | 'di' (bay; Sơ sinh là nhảy trong vỏ trứng) | 'boi' */
const CHO = new Map(); // chỗ mỗi con đang đứng hoặc đang tới, để không con nào đứng chồng lên con khác
/** Trong các điểm i được phép, chọn ngẫu nhiên một điểm cách xa các con còn lại; chỗ nào cũng chật thì lấy điểm xa nhất */
function choTrong(diem, ds, ai, w) {
  const kc = (i) => Math.min(Infinity, ...[...CHO].filter(([k]) => k !== ai).map(([, [x, y]]) => Math.hypot(diem[i][0] - x, (diem[i][1] - y) * 1.6)));
  const rong = ds.filter((i) => kc(i) > w * 0.17); return rong.length ? rong[Math.floor(Math.random() * rong.length)] : ds.reduce((a, i) => (kc(i) > kc(a) ? i : a));
}
export function useDao(khung, lat, b, viec, tt) {
  const [act, setAct] = useState(''), r = useRef(tt); r.current = tt;
  useEffect(() => {
    const loi = loiDi(b, viec), { diem, noi } = loi, ai = {}, nha = choTrong(diem, [...diem.keys()], ai, b.w), boi = viec === 'boi', yen = matchMedia('(prefers-reduced-motion:reduce)').matches, san = khung.current.parentElement;
    let id, truoc = 0, o = nha, [x, y] = diem[nha], hx = x, hy = y, ds = [], kieu = '', cho = performance.now() + 1200 + Math.random() * 2500, hen = 0, hien = false, huong = 1, nga = 0, ne = 0, w = san.clientWidth;
    CHO.set(ai, diem[nha]);
    const ro = new ResizeObserver(() => { w = san.clientWidth; }); ro.observe(san);
    const dat = (k) => { if (k !== kieu || hien) { kieu = k; hien = false; setAct(k); } };
    const buoc = (ms) => {
      id = requestAnimationFrame(buoc);
      const e = khung.current, dt = Math.min(0.05, (ms - truoc) / 1000 || 0); truoc = ms; if (!e) return;
      const s = r.current, p = ((ms / 1000) * NHAY) % 1, duoiDat = p > TREN, nhay = kieu === 'tung' || (kieu === 'di' && s.bac < 2);
      if (s.dung) { if (kieu && (!nhay || duoiDat || s.gap)) dat(''); if (hien) dat(''); hen = 0; cho = ms + 2500; }
      else if (!kieu && ms > cho && !yen && (boi || ds.length || duoiDat)) {
        if (!ds.length) { const toi = choTrong(diem, [...diem.keys()].filter((i) => i !== o), ai, b.w); CHO.set(ai, diem[toi]); ds = duong(noi, o, toi); }
        const bay = !boi && !s.chay && (viec !== 'vuon' || s.bac > 4) && (s.bac > 4 || (s.bac > 1 && s.rong && Math.random() < 0.55)); if (boi) dat('boi'); else if (bay || duoiDat) dat(bay || s.bac < 2 ? 'di' : 'tung');
      }
      let dy = 0;
      if (kieu && ds.length && !(nhay && duoiDat)) { // nhảy thì chỉ tiến lên lúc đang ở trên không
        let con = b.w * (nhay ? b.toc[0] / TREN : boi ? b.toc[0] * 0.8 : b.toc[1]) * dt;
        while (con > 0 && ds.length) {
          const [gx, gy] = diem[ds[0]], l = Math.hypot(gx - x, gy - y);
          if (Math.abs(gx - x) > 3) huong = gx > x ? 1 : -1; dy = Math.atan2(gy - y, Math.abs(gx - x) + 40);
          if (l <= con) { x = gx; y = gy; con -= l; o = ds.shift(); } else { x += ((gx - x) / l) * con; y += ((gy - y) / l) * con; con = 0; }
        }
      }
      if (kieu && !ds.length && (!nhay || duoiDat)) { dat(''); cho = ms + 3000 + Math.random() * 4000; if (s.canh && viec === 'dao' && !yen && Math.random() < 0.6) { hen = ms + 900; cho = ms + 16000; } }
      if (!kieu && hen && ms > hen) { hen = 0; const c = lat.current && lat.current.querySelector('canvas'); if (c && c.offsetHeight * 0.95 * (0.78 + 0.22 * Math.max(0, Math.min(1, (hy - b.xa[0]) / (b.xa[1] - b.xa[0])))) < (hy * w) / b.w) { hien = true; setAct('canh'); } else cho = ms + 2500; } // sát mép trên thì thôi, kẻo ngọn cây chui ra ngoài khung
      if (!kieu) huong = quayVao(hx, b.w, huong);
      const m = nhay ? 1 : 1 - Math.exp(-dt * 3.2); hx += (x - hx) * m; hy += (y - hy) * m; // bay thì ôm cua mềm
      nga += ((boi ? 0.05 * Math.sin(ms / 620) : kieu === 'di' && !nhay ? Math.max(-0.3, Math.min(0.3, dy * 0.55)) * (s.phi ? 0.3 : 1) : 0) - nga) * (1 - Math.exp(-dt * 3));
      const co = 0.78 + 0.22 * Math.max(0, Math.min(1, (hy - b.xa[0]) / (b.xa[1] - b.xa[0]))), f = w / b.w; // ở xa thì nhỏ hơn
      ne += ((kieu === 'di' && !nhay && s.beBay ? 1 : 0) - ne) * (1 - Math.exp(-dt * 4)); // đang bay thì giữ cả thân trong khung, không lẹm mép
      const cv = ne > 0.01 && lat.current && lat.current.querySelector('canvas'), nt = cv ? Math.min(w / 2, (cv.offsetWidth * s.beBay * co) / 2 + 4) : 0, Z = hx * f + (Math.max(nt, Math.min(w - nt, hx * f)) - hx * f) * ne;
      e.style.transform = `translate(${Z}px,${hy * f}px) translate(-50%,-100%)`; e.style.setProperty('--s', co.toFixed(3)); if (viec !== 'dao') e.style.zIndex = hy < b.luoi[1] + 5 ? 1 : 7; // đứng sau ruộng thì cây che phía trước
      e.dataset.nhin = huong; e.dataset.cao = hy * f < 235 ? '1' : ''; const nua = s.menu ? 112 : 80, X = Z; e.style.setProperty('--lech', Math.round(Math.max(nua, Math.min(w - nua, X)) - X) + 'px'); // lời nói không tràn ra ngoài khung
      if (s.menu) { const mn = e.querySelector('.nt-menu'); if (mn) e.style.setProperty('--ha', Math.round(Math.max(0, mn.offsetHeight + 14 - (hy * f - e.offsetHeight * co))) + 'px'); } // thú đứng cao thì hạ bảng nút xuống cho khỏi bị cắt
      if (lat.current) lat.current.style.transform = `scale(${co * huong},${co}) rotate(${nga.toFixed(3)}rad)`;
    };
    id = requestAnimationFrame(buoc);
    return () => { cancelAnimationFrame(id); CHO.delete(ai); ro.disconnect(); setAct(''); };
  }, [b, viec, khung, lat]);
  return act;
}
