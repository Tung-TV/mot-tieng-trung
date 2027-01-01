// Mọt đi lại trên mọi trang: đứng nghỉ ở mép dưới, đi bộ, nhảy tưng tưng, bay lượn quanh màn hình rồi nằm ngủ trên nóc banner.
// Thỏ (tt.nhay) thì không bay: nhảy từng bước ở mép dưới, muốn lên banner ngủ thì nhảy vọt một phát.
// Khác rồng (thân dài phải uốn theo đường bay, xem bay.js): mọt là khối tròn nên chỉ cần dời cả thẻ và nghiêng người.
import { useEffect, useRef, useState } from 'react';
import { coChu, choDau, deChu, nocBanner } from './bay.js';
import { NHAY, TREN } from './dao.js';
import { CO_THO } from './tho.js';
const TOI_THIEU = [0, 80, 86, 96, 106, 118, 130], DAI = [0, 0, 0.066, 0.08, 0.096, 0.115, 0.138];
/** Bề ngang thẻ .ptg của mọt (hoặc thỏ) ở bậc b */
export const beMot = (b, loai) => (loai === 'tho' ? CO_THO : 1) * Math.max(TOI_THIEU[b], Math.min(260, innerWidth * DAI[b]));

/** Trả về '' (đứng) | 'di' (bay; Sơ sinh là nhảy trong vỏ) | 'tung' (nhảy) | 'buoc' (đi bộ) | 'vot' (thỏ nhảy vọt) | 'ngu' */
export function useLuon(khung, than, tt) {
  const [act, setAct] = useState(''), r = useRef(tt); r.current = tt;
  const { co } = tt;
  useEffect(() => {
    if (!co) { setAct(''); return undefined; }
    const yen = matchMedia('(prefers-reduced-motion:reduce)').matches, day = () => innerHeight - 56, rong = () => (khung.current ? khung.current.offsetWidth : 90);
    const le = () => rong() / 2 + 26; // chừa mép trái cho nút bật tắt
    let id, truoc = 0, x = le(), y = day(), vx = 0, vy = 0, huong = 1, nga = 0, viec = 'dung', nay = null, luc = performance.now(), cho = 5000, nha = x, bn = null, diem = [], ngo = false, soi = 0, mo = 1, vot = null;
    const dat = (a) => { if (a !== nay) { nay = a; setAct(a); } };
    const chuyen = (v, a, c = 1e9) => { viec = v; luc = performance.now(); cho = c; dat(a); };
    const nghi = () => { bn = null; diem = []; chuyen('dung', '', 7000 + Math.random() * 7000); };
    const noc = () => { // chỗ nằm trên banner; null nếu banner đã cuộn khỏi màn hình
      if (!bn || !bn.b.isConnected) return null; const q = bn.b.getBoundingClientRect();
      const t = q.top + bn.dy; return t > 30 && t < innerHeight - 40 ? { x: q.left + bn.x, y: t - 46 } : null;
    };
    const timNoc = () => nocBanner(rong() * 1.15, rong() * 0.8);
    const canh = (kieu) => { if (r.current.nhay) { vot = { x, y, t: performance.now() }; chuyen('vot', 'vot'); return; } // cất cánh: 'vong' lượn quanh màn hình, 'thang' bay thẳng tới đích
      const w = innerWidth, h = innerHeight, m = rong() * 0.8, n = Math.max(m, w * 0.14), v = [[w - n, h * 0.62], [w - n * 1.1, m + 30], [w * 0.5, m + 60], [n, m + 30], [n, h * 0.55]];
      diem = kieu === 'thang' ? [] : x < w / 2 ? v : [...v].reverse(); vx = 0; vy = -60; chuyen('bay', 'di');
    };
    const lam = (v) => { // bắt đầu một việc: buoc | tung | bay | ngu
      const b = r.current.bac; if (v === 'ngu') { bn = b > 1 && !yen ? timNoc() : null; if (bn) { ngo = true; canh('thang'); } else chuyen('ngu', 'ngu', 30000); return; }
      if (yen) return; if (r.current.nhay && b > 1) { if (v === 'bay' && Math.random() < 0.5) { lam('ngu'); return; } v = 'tung'; } if (v === 'bay' && b > 1) { ngo = Math.random() < 0.5; canh('vong'); return; }
      nha = choDau(rong(), le()); if (Math.abs(nha - x) < 60) nha = x < innerWidth / 2 ? Math.min(innerWidth - 170, x + 180) : Math.max(le(), x - 180);
      chuyen('di', b < 2 ? 'di' : v === 'tung' ? 'tung' : 'buoc');
    };
    const goi = (e) => { if (!e.detail) return; if (viec === 'ngu' && y < day() - 5) { ngo = false; canh('vong'); } else { x = Math.max(le(), x); lam(e.detail); } }; // nút xem thử, chỉ có ở bản thử
    if (window.MOT_THU) addEventListener('mot-lam', goi);

    const buoc = (ms) => {
      id = requestAnimationFrame(buoc);
      const dt = Math.min(0.05, (ms - truoc) / 1000 || 0), s = r.current, e = khung.current, W = rong(); truoc = ms; if (!e) return;
      const tren = noc();
      if (s.noi || s.truyen) { if (viec !== 'dung') nghi(); luc = ms; cho = 6000; nha = Math.max(le(), Math.min(x, innerWidth - 260)); }
      else if (s.ngu) { if (viec === 'dung' || viec === 'di') lam('ngu'); else if (viec === 'bay' && !ngo) { ngo = true; bn = timNoc(); diem = []; } if (viec === 'ngu') luc = ms; }
      else if (viec === 'ngu' && ms - luc > cho) { if (y < day() - 5) { ngo = false; canh('thang'); nha = choDau(W, le()); } else nghi(); }
      else if (viec === 'dung' && ms - luc > cho && !document.hidden) { const q = Math.random(); lam(s.bac < 2 || q < 0.3 ? 'tung' : q < 0.5 ? 'buoc' : 'bay'); if (viec === 'dung') luc = ms; }

      let nghieng = 0;
      if (viec === 'bay') {
        const V = 150 + s.bac * 14; let gx, gy;
        if (diem.length) { [gx, gy] = diem[0]; if (Math.hypot(gx - x, gy - y) < 110) { diem.shift(); if (!diem.length) { if (ngo) { bn = timNoc(); if (!bn) ngo = false; } nha = choDau(W, le()); } } }
        else { const o = (ngo && tren) || { x: Math.max(le(), nha), y: day() }; if (ngo && !tren) ngo = false; gx = o.x; gy = o.y - Math.min(70, Math.abs(o.x - x) * 0.5); } // tới phía trên chỗ đậu rồi mới hạ xuống
        const xa = Math.hypot(gx - x, gy - y), a = Math.atan2(gy - y, gx - x) + (diem.length ? 0.45 * Math.sin(ms / 520) : 0), v = diem.length ? V : Math.min(V, 28 + xa * 1.5), e1 = 1 - Math.exp(-dt * (diem.length ? 2.2 : 4));
        vx += (Math.cos(a) * v - vx) * e1; vy += (Math.sin(a) * v - vy) * e1; x += vx * dt; y += vy * dt;
        if (!diem.length) { const o = (ngo && tren) || { y: day() }; if (y > o.y && (!ngo || Math.abs(gx - x) < W)) { y = o.y; vy = Math.min(0, vy); } } // không lún quá chỗ đậu
        if (Math.abs(vx) > 26) huong = vx > 0 ? 1 : -1; nghieng = Math.max(-0.32, Math.min(0.32, Math.atan2(vy, Math.abs(vx) + 60) * 0.5));
        if (!diem.length && xa < 5) { x = gx; y = gy; if (ngo) chuyen('ngu', 'ngu', 30000 + Math.random() * 15000); else nghi(); }
      } else if (viec === 'vot') { // một cú nhảy theo đường cong từ chỗ đứng tới banner, hoặc từ banner xuống đất
        if (ngo && !tren) ngo = false; const o = (ngo && tren) || { x: Math.max(le(), nha), y: day() }, xa = Math.hypot(o.x - vot.x, o.y - vot.y), T = 700 + Math.min(700, xa * 0.9), q = Math.min(1, (ms - vot.t) / T), cao = Math.min(70 + xa * 0.16, Math.max(20, Math.min(vot.y, o.y) - W * 0.6)), cu = [x, y];
        x = vot.x + (o.x - vot.x) * q; y = vot.y + (o.y - vot.y) * q - cao * 4 * q * (1 - q); if (Math.abs(o.x - vot.x) > 4) huong = o.x > vot.x ? 1 : -1;
        if (q < 0.96 && dt) nghieng = Math.max(-0.6, Math.min(0.6, Math.atan2(y - cu[1], Math.abs(x - cu[0]) + 60 * dt) * 0.6)); if (q >= 1) { if (ngo) chuyen('ngu', 'ngu', 30000 + Math.random() * 15000); else nghi(); }
      } else if (viec === 'di') { // đi bộ, hoặc nhảy: chỉ tiến lên lúc chân rời đất
        const nhay = nay !== 'buoc', p = ((ms / 1000) * NHAY) % 1, dx = nha - x, b = Math.min(Math.abs(dx), (nhay ? (p < TREN ? 105 / TREN : 0) : 46) * (0.8 + s.bac * 0.07) * dt);
        if (Math.abs(dx) > 2) huong = dx > 0 ? 1 : -1; x += Math.sign(dx) * b; y = day(); if (Math.abs(nha - x) < 1 && (!nhay || p > TREN)) nghi();
      } else if (viec === 'ngu' && bn) {
        if (tren) { x = tren.x; y = tren.y; } else { bn = null; ngo = false; y = Math.max(-W, Math.min(day(), y)); if (yen) nghi(); else { nha = choDau(W, le()); canh('thang'); } } // banner cuộn mất thì bay về chỗ cũ
      } else { const f = s.noi || s.truyen ? 1 - Math.exp(-dt * 7) : 1; nha = Math.max(le(), Math.min(innerWidth - W / 2, s.noi ? nha : x)); x += (nha - x) * f; y += (day() - y) * f; huong = 1; }
      nga += (nghieng - nga) * (1 - Math.exp(-dt * 6));
      if (ms - soi > 250) { // đè lên chữ thì mờ bớt để vẫn đọc được
        soi = ms; let n = 0;
        if (viec === 'bay' || viec === 'vot') { for (let i = -1; i <= 1; i++) for (let j = 0; j < 3; j++) if (coChu(x + i * W * 0.3, y + 30 - j * W * 0.25)) n += 2; } else if (!s.noi && !(viec === 'ngu' && bn)) n = deChu(x, y + 50, W);
        const m = n > 2 ? 0.45 : 1; if (m !== mo) { mo = m; e.style.opacity = m; }
      }
      e.style.transform = `translate(${x - W / 2}px,${y - day()}px)`; if (than.current) than.current.style.transform = huong === 1 && Math.abs(nga) < 0.002 ? '' : `scaleX(${huong}) rotate(${nga.toFixed(3)}rad)`;
    };
    id = requestAnimationFrame(buoc);
    return () => { cancelAnimationFrame(id); removeEventListener('mot-lam', goi); };
  }, [co, khung, than]);
  return act;
}
