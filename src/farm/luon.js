// Mọt đi lại trên mọi trang: đứng nghỉ ở mép dưới, đi bộ, nhảy tưng tưng, bay lượn quanh màn hình rồi nằm ngủ trên nóc banner.
// Thỏ (tt.nhay) thì không bay: nhảy từng bước ở mép dưới, muốn lên banner ngủ thì nhảy vọt một phát.
// Phượng (tt.canh) bay như mọt; kỳ lân (tt.phi) phi nước kiệu dưới đất, nhảy vọt lên banner như thỏ. Cả hai đứng yên một lúc thì gọi hoạt cảnh riêng.
// Hoá hình người (tt.nguoi) lướt đi nhẹ nhàng, hay tới ngồi buông chân trên mép khung; dưới đất thì đứng, vẫy tay rồi ngồi đọc sách.
// Khác rồng (thân dài phải uốn theo đường bay, xem bay.js): mọt là khối tròn nên chỉ cần dời cả thẻ và nghiêng người.
import { useEffect, useRef, useState } from 'react';
import { CO_NHO, biChe, coChu, choDau, deChu, manNho, nocBanner, taoLopSau } from './bay.js';
import { NHAY, TREN, quayVao } from './dao.js';
import { chanBuong } from './linh.js';
import { CO_THO } from './tho.js';
const TOI_THIEU = [0, 80, 86, 96, 106, 118, 130], DAI = [0, 0, 0.066, 0.08, 0.096, 0.115, 0.138];
// quanh chỗ đứng (đủ rộng cho cây, cho mây) có trống chữ không
const trongChu = (x, y, w) => { for (let i = -0.75; i <= 0.75; i += 0.1) for (let j = 0.04; j < 1.3; j += 0.07) if (coChu(x + i * w, y - j * w)) return false; return true; };
/** Bề ngang thẻ .ptg của mọt (hoặc thỏ) ở bậc b */
export const beMot = (b, loai, nguoi) => (nguoi ? (innerWidth < 700 ? 1.2 : 1.4) : 1) * (manNho() ? CO_NHO : 1) * (loai === 'tho' ? CO_THO : loai === 'phuong' || loai === 'kylan' ? 1.02 : 1) * Math.max(TOI_THIEU[b], Math.min(260, innerWidth * DAI[b]));

/** Trả về '' (đứng) | 'di' (bay; Sơ sinh là nhảy trong vỏ) | 'tung' (nhảy) | 'buoc' (đi bộ) | 'vot' (nhảy vọt) | 'canh' (hoạt cảnh riêng lúc đứng yên) | 'ngoi' | 'chao' | 'doc' (hoá hình) | 'ngu' */
export function useLuon(khung, than, tt) {
  const [act, setAct] = useState(''), r = useRef(tt); r.current = tt;
  const { co } = tt;
  useEffect(() => {
    if (!co) { setAct(''); return undefined; }
    const yen = matchMedia('(prefers-reduced-motion:reduce)').matches, day = () => innerHeight - 56, rong = () => (khung.current ? khung.current.offsetWidth : 90);
    const le = () => (r.current.canh ? rong() * 0.98 : rong() / 2 + 26); // chừa mép trái cho nút bật tắt, và cho cây, mây của linh thú
    let id, truoc = 0, x = le(), y = day(), vx = 0, vy = 0, huong = 1, nga = 0, viec = 'dung', nay = null, luc = performance.now(), cho = 5000, nha = x, bn = null, diem = [], ngo = false, daXem = false, soi = 0, nup = false, lui = false, soat = 0, vot = null, vao = false, roi = null; const mat = taoLopSau(); // vao: đã ở phía trên chỗ đậu, ra trước khung để hạ xuống; roi: đang nhấc chân khỏi mép khung, lên tới đây mới chui ra sau
    const dat = (a) => { if (a !== nay) { nay = a; setAct(a); } };
    const chuyen = (v, a, c = 1e9) => { viec = v; luc = performance.now(); cho = c; dat(a); };
    const nghi = () => { bn = null; diem = []; daXem = false; chuyen('dung', '', ((r.current.canh || r.current.nguoi ? 17000 : 7000) + Math.random() * 7000) * (manNho() ? (x > le() + 40 ? 0.1 : 2) : 1)); }; // điện thoại: đi dạo xong thì về góc ngay, ở góc thì nghỉ lâu
    const chan = () => { const c = than.current && than.current.querySelector('canvas'); return c ? c.offsetWidth * chanBuong(r.current.nguoi) : 0; }, cb = () => (bn && bn.nho ? 0 : chan()), nam = () => (bn && bn.nho && !r.current.ngu ? '' : r.current.nguoi && !r.current.ngu ? 'ngoi' : 'ngu');
    const noc = () => { // chỗ nằm trên banner; null nếu banner đã cuộn khỏi màn hình
      if (!bn || !bn.b.isConnected) return null; const q = bn.b.getBoundingClientRect();
      const t = q.top + bn.dy + (nay === 'ngoi' || (r.current.nguoi && viec === 'bay' && !r.current.ngu) ? cb() : 0); return t > 30 && t < innerHeight - (nay === 'ngoi' ? 4 : 40) ? { x: q.left + bn.x, y: t - 46 } : null;
    };
    const timNoc = () => (r.current.nguoi ? nocBanner(rong() * 0.8, rong() * 0.88, rong() * 0.7, r.current.ngu ? 0 : chan()) : nocBanner(rong() * 1.15, rong() * 0.8));
    const sangCho = () => { const c = timNoc(); if (!c) return false; lui = false; bn = c; ngo = true; canh('thang'); return true; }; // điện thoại: dời sang chỗ trống khác
    const canh = (kieu) => { const ng = nay === 'ngoi' ? chan() : 0; vao = false; roi = ng ? y - ng : null; if (r.current.nhay) { vot = { x, y, t: performance.now() }; chuyen('vot', 'vot'); return; } // cất cánh: 'vong' lượn quanh màn hình, 'thang' bay thẳng tới đích
      const w = innerWidth, h = innerHeight, m = rong() * 0.8, n = Math.max(m, w * 0.14), v = [[w - n, h * 0.62], [w - n * 1.1, m + 30], [w * 0.5, m + 60], [n, m + 30], [n, h * 0.55]];
      diem = kieu === 'thang' ? [] : x < w / 2 ? v : [...v].reverse(); if (ng) diem.unshift([x, y - ng - 120]); vx = 0; vy = -60; chuyen('bay', 'di');
    };
    const lam = (v) => { // bắt đầu một việc: buoc | tung | bay | ngu
      const b = r.current.bac; if (v === 'canh') { if (r.current.canh && !yen) { nghi(); daXem = true; dat('canh'); } return; } if (v === 'ngu') { bn = b > 1 && !yen ? timNoc() : null; if (bn) { ngo = true; canh('thang'); } else chuyen('ngu', r.current.nguoi && !r.current.ngu ? 'doc' : 'ngu', 30000); return; }
      if (yen) return; if (manNho() && b > 1) { if (!sangCho()) nghi(); return; } if (r.current.nguoi) { bn = Math.random() < 0.75 ? timNoc() : null; ngo = !!bn; if (!ngo) { nha = choDau(rong(), le()); if (Math.abs(nha - x) < 90) nha = x < innerWidth / 2 ? innerWidth * 0.7 : le(); } canh(Math.random() < 0.3 ? 'vong' : 'thang'); return; }
      if (r.current.linh && b > 1 && !r.current.nhay) v = 'bay'; if (r.current.nhay && b > 1) { if (v === 'bay' && Math.random() < 0.5) { lam('ngu'); return; } v = r.current.phi ? 'buoc' : 'tung'; } if (v === 'bay' && b > 1) { ngo = Math.random() < 0.5; canh('vong'); return; }
      nha = choDau(rong(), le()); if (Math.abs(nha - x) < 60) nha = x < innerWidth / 2 ? Math.min(innerWidth - 170, x + 180) : Math.max(le(), x - 180);
      chuyen('di', b < 2 ? 'di' : v === 'tung' ? 'tung' : 'buoc');
    };
    const goi = (e) => { if (!e.detail) return; if (viec === 'ngu' && bn) { ngo = false; canh('vong'); } else { x = Math.max(le(), x); lam(e.detail); } }; // nút xem thử, chỉ có ở bản thử
    if (window.MOT_THU) addEventListener('mot-lam', goi);

    const buoc = (ms) => {
      id = requestAnimationFrame(buoc);
      const dt = Math.min(0.05, (ms - truoc) / 1000 || 0), s = r.current, e = khung.current, W = rong(); truoc = ms; if (!e) return;
      let tren = noc();
      if (s.noi || s.truyen) { if (viec !== 'dung') nghi(); dat(''); daXem = false; luc = ms; cho = 6000; nha = Math.max(le(), Math.min(x, innerWidth - 260)); }
      else if (s.ngu) { if (viec === 'dung' || viec === 'di') lam('ngu'); else if (viec === 'bay' && !ngo) { ngo = true; bn = timNoc(); diem = []; } if (viec === 'ngu') { luc = ms; if (nay === 'ngoi' || (bn && bn.nho)) dat('ngu'); } }
      else if (viec === 'ngu' && ms - luc > cho) { if (bn && manNho() && sangCho()) { /* đã sang chỗ mới */ } else if (bn) { ngo = false; canh('thang'); nha = choDau(W, le()); } else nghi(); }
      else if (viec === 'dung' && ms - luc > cho && !document.hidden) { const q = Math.random(); lam(s.bac < 2 || q < 0.3 ? 'tung' : q < 0.5 ? 'buoc' : 'bay'); if (viec === 'dung') luc = ms; }
      else if (viec === 'dung' && s.nguoi && !s.ngu) { const q = (ms - luc) / 1000; if (q > 1 && q < 20) dat(q < 3.6 ? 'chao' : q < 5 ? '' : 'doc'); }
      else if (viec === 'dung' && s.canh && !daXem && !yen && ms - luc > 2600 && !document.hidden) { daXem = true; if (trongChu(x, y, W)) dat('canh'); } // chỗ trống mới gọi cây, gọi mây, để không che chữ

      let nghieng = 0, sau = false; tren = noc(); // vừa chọn chỗ nằm mới thì phải đo lại
      if (viec === 'bay') {
        const V = (150 + s.bac * 14) * (manNho() ? 1.4 : 1), c0 = s.nguoi && !s.ngu ? cb() : 0; let gx, gy;
        if (diem.length) { [gx, gy] = diem[0]; if (Math.hypot(gx - x, gy - y) < 110) { diem.shift(); if (!diem.length) { if (ngo) { bn = timNoc(); if (!bn) ngo = false; } nha = choDau(W, le()); } } }
        else { const o = (ngo && tren) || { x: Math.max(le(), nha), y: day() }; if (ngo && !tren) ngo = false; gx = o.x; if (ngo && Math.abs(o.x - x) < W * 0.5 && y <= o.y - c0 + 3) vao = true; if (!ngo) vao = Math.hypot(o.x - x, o.y - y) < 90; gy = o.y - Math.min(70, Math.abs(o.x - x) * 0.5) - (ngo && !vao ? c0 + 6 : 0); } // tới phía trên chỗ đậu rồi mới hạ xuống
        const xa = Math.hypot(gx - x, gy - y), a = Math.atan2(gy - y, gx - x) + (diem.length ? 0.45 * Math.sin(ms / 520) : 0), v = diem.length ? V : Math.min(V, 28 + xa * 1.5), e1 = 1 - Math.exp(-dt * (diem.length ? 2.2 : 4));
        vx += (Math.cos(a) * v - vx) * e1; vy += (Math.sin(a) * v - vy) * e1; const yCu = y; x += vx * dt; y += vy * dt;
        if (!diem.length) { const o = (ngo && tren) || { y: day() }; if (y > o.y && yCu <= o.y + 1 && (!ngo || Math.abs(gx - x) < W)) { y = o.y; vy = Math.min(0, vy); } } // không lún quá chỗ đậu
        if (Math.abs(vx) > 26) huong = vx > 0 ? 1 : -1; nghieng = Math.max(-0.32, Math.min(0.32, Math.atan2(vy, Math.abs(vx) + 60) * 0.5)) * (s.nguoi ? 0.3 : 1);
        if (roi !== null && (y <= roi || ms - luc > 1500)) roi = null; sau = !vao && roi === null;
        if (!diem.length && xa < 5 && (!ngo || vao)) { sau = false; x = gx; y = gy; if (ngo) { chuyen('ngu', nam(), 30000 + Math.random() * 15000); } else nghi(); }
      } else if (viec === 'vot') { // một cú nhảy theo đường cong từ chỗ đứng tới banner, hoặc từ banner xuống đất
        if (ngo && !tren) ngo = false; const o = (ngo && tren) || { x: Math.max(le(), nha), y: day() }, xa = Math.hypot(o.x - vot.x, o.y - vot.y), T = 700 + Math.min(700, xa * 0.9), q = Math.min(1, (ms - vot.t) / T), cao = Math.min(70 + xa * 0.16, Math.max(20, Math.min(vot.y, o.y) - W * 0.6)), cu = [x, y];
        x = vot.x + (o.x - vot.x) * q; y = vot.y + (o.y - vot.y) * q - cao * 4 * q * (1 - q); if (Math.abs(o.x - vot.x) > 4) huong = o.x > vot.x ? 1 : -1;
        if (ngo ? q > 0.5 && Math.abs(o.x - x) < W * 0.5 && y <= o.y + 3 : q > 0.72) vao = true; sau = !vao && q < 1;
        if (q < 0.96 && dt) nghieng = Math.max(-0.6, Math.min(0.6, Math.atan2(y - cu[1], Math.abs(x - cu[0]) + 60 * dt) * 0.6)); if (q >= 1) { if (ngo) chuyen('ngu', nam(), 30000 + Math.random() * 15000); else nghi(); }
      } else if (viec === 'di') { // đi bộ, hoặc nhảy: chỉ tiến lên lúc chân rời đất
        const nhay = nay !== 'buoc', p = ((ms / 1000) * NHAY) % 1, dx = nha - x, b = Math.min(Math.abs(dx), (nhay ? (p < TREN ? 105 / TREN : 0) : s.phi ? 125 : 46) * (0.8 + s.bac * 0.07) * dt);
        if (Math.abs(dx) > 2) huong = dx > 0 ? 1 : -1; x += Math.sign(dx) * b; y = day(); sau = !manNho() && Math.abs(nha - x) > 30; if (Math.abs(nha - x) < 1 && (!nhay || p > TREN)) nghi();
      } else if (viec === 'ngu' && bn) {
        if (tren) { x = tren.x; y = tren.y; huong = quayVao(x, innerWidth, huong); } else { bn = null; ngo = false; y = Math.max(-W, Math.min(day(), y)); if (yen) nghi(); else if (!(manNho() && s.bac > 1 && sangCho())) { nha = choDau(W, le()); canh('thang'); } } // banner cuộn mất thì bay về chỗ cũ
      } else { const f = s.noi || s.truyen || manNho() ? 1 - Math.exp(-dt * 7) : 1; nha = lui && !s.noi ? -W * 0.1 : Math.max(le(), Math.min(innerWidth - W / 2, s.noi ? nha : x)); x += (nha - x) * f; y += (day() - y) * f; huong = quayVao(x, innerWidth, huong); }
      nga += (nghieng - nga) * (1 - Math.exp(-dt * 6));
      if (ms - soi > 250) { // đứng nghỉ mà lỡ đè lên chữ thì nép ra sau khung; bị che gần hết thì tìm nóc khung khác mà đậu
        soi = ms; let n = 0;
        if (viec === 'dung' || (viec === 'ngu' && !bn)) { if (!s.noi) n = deChu(x, y + 50, W); }
        if (manNho() && viec === 'dung' && n && !s.noi && !s.truyen && ms - luc > 800 && ms - soat > 1500 && !document.hidden) { soat = ms; if (yen || s.bac < 2 || !sangCho()) lui = true; }
        nup = !manNho() && n > (nup ? 0 : 2);
        if (nup && !yen && !s.ngu && !s.truyen && s.bac > 1 && viec === 'dung' && ms - luc > 4000 && !document.hidden && biChe(x, y, W)) { const c = timNoc(); if (c) { bn = c; ngo = true; nup = false; canh('thang'); } }
      }
      mat.doi(e, sau || (nup && !s.noi), ms, x, y, W);
      e.style.opacity = mat.an ? 0 : 1;
      e.style.transform = `translate(${x - W / 2}px,${y - day()}px)`; if (than.current) than.current.style.transform = huong === 1 && Math.abs(nga) < 0.002 ? '' : `scaleX(${huong}) rotate(${nga.toFixed(3)}rad)`;
    };
    id = requestAnimationFrame(buoc);
    return () => { cancelAnimationFrame(id); if (khung.current) { khung.current.style.zIndex = ''; khung.current.style.opacity = 1; } removeEventListener('mot-lam', goi); };
  }, [co, khung, than]);
  return act;
}
