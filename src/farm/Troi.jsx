// Khung cảnh sống động: cây trong tranh đung đưa, chim bay qua, gió thổi, tuyết rơi. Thời tiết đổi dần, không chồng lên nhau.
import { memo, useEffect, useState } from 'react';
import { Svg } from './Hop.jsx';
import { tranh } from './scene.js';
export const THOI_TIET = ['nang', 'gio', 'nang', 'tuyet'];
const LAU = { nang: 70000, gio: 30000, tuyet: 45000 };

/** Trả về [tên thời tiết, hàm đổi ngay] */
export function useThoiTiet() {
  const [i, setI] = useState(0), sau = () => setI((x) => (x + 1) % THOI_TIET.length);
  useEffect(() => { const t = setTimeout(sau, LAU[THOI_TIET[i]]); return () => clearTimeout(t); }, [i]);
  return [THOI_TIET[i], sau];
}

const day = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const CHIM = `<g fill="#5b6b78"><path d="M10 20C16 15 26 15 33 18L42 16 36 21C30 26 18 26 10 20Z"/><path class="canh" d="M20 18C18 8 22 2 31 0 30 8 30 13 28 18Z" fill="#74869a"/><circle cx="35" cy="17.5" r="1" fill="#fff"/></g>`;

export const Troi = memo(function Troi({ b, tt }) {
  return (
    <div className="tr-lop" aria-hidden="true">
      {b.cay.map(([x, y, rx, ry], i) => {
        const w = rx * 2, h = ry * 2, l = x - rx, t = y - ry; // mảnh tranh có viền mờ, đặt đè đúng chỗ cũ rồi nghiêng nhẹ
        return <i key={i} className="tr-cay" style={{ left: (l / b.w) * 100 + '%', top: (t / b.h) * 100 + '%', width: (w / b.w) * 100 + '%', height: (h / b.h) * 100 + '%', backgroundImage: `url("${tranh(b.nen)}")`, backgroundSize: `${(b.w / w) * 100}% ${(b.h / h) * 100}%`, backgroundPosition: `${(l / (b.w - w)) * 100}% ${(t / (b.h - h)) * 100}%`, animationDelay: -i * 1.3 + 's' }} />;
      })}
      <div className="tr-dan">{day(3, (i) => <Svg key={i} className="tr-chim" viewBox="0 0 46 28" html={CHIM} style={{ left: [0, -24, -44][i], top: [0, 11, -4][i], '--tre': -i * 0.17 + 's' }} />)}</div>
      {tt === 'gio' && <>
        {day(4, (i) => <Svg key={'g' + i} className="tr-gio" viewBox="0 0 200 30" html='<path d="M2 20C50 6 90 26 140 14 172 6 176 24 160 22" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" pathLength="100"/>' style={{ top: 12 + i * 13 + '%', left: ((i * 37) % 70) + '%', animationDelay: i * 0.7 + 's' }} />)}
        {day(7, (i) => <i key={'l' + i} className="tr-la" style={{ top: 8 + ((i * 29) % 75) + '%', animationDelay: (i * 0.45) % 4 + 's', background: ['#f7b9b4', '#a9c46c', '#fbd3cd'][i % 3] }} />)}
      </>}
      {tt === 'tuyet' && day(28, (i) => { const c = 2 + (i % 4); return <i key={i} className="tr-tuyet" style={{ left: ((i * 61.8) % 100) + '%', width: c, height: c, animationDuration: 13 - (i % 4) * 1.8 + 's', animationDelay: -((i * 1.37) % 12) + 's' }} />; })}
    </div>
  );
});
