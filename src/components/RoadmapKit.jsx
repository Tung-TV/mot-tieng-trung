// Hai khối của trang Lộ trình chạy bằng mã gốc của bản HTML mới (public/luyen/prep.js, test.js, tạo bằng scripts/luyen/build.py):
//  - Prep: trạm chuẩn bị (hành trang, dụng cụ, app, cài bàn phím, 7 ngày khởi động)
//  - LevelTest: test trình độ nhanh cho mọi người để biết nên bắt đầu từ bậc nào (không ghi vào tài khoản, không mở khoá chặng)
import { useEffect, useRef } from 'react';
import { copyText } from '../services/util.js';

const jobs = {};
export const load = (src) => (jobs[src] = jobs[src] || new Promise((res, rej) => {
  const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete jobs[src]; rej(); };
  document.head.appendChild(s);
}));

export function Prep({ settings, documents }) {
  const box = useRef(null);
  useEffect(() => {
    let live = true;
    window.MOT_PREP = {
      TOOLS: settings.tools || [], AFF: settings.affiliate || {}, APPS: settings.apps || [],
      DOCS: documents.filter((d) => d.published !== false && d.url).map((d) => ({ n: d.name, u: d.url })),
      copy: async (b) => { const o = b.textContent; await copyText((settings.prompts || {})[b.dataset.copy] || ''); b.textContent = 'Đã sao chép'; setTimeout(() => { b.textContent = o; }, 1600); },
    };
    load('luyen/prep.js').then(() => live && window.MotPrep.mount(), () => {});
    return () => { live = false; };
  }, [settings, documents]);
  return <div ref={box} dangerouslySetInnerHTML={PREP} />;
}
const PREP = { __html: '<div id="prepRoot" class="prep"></div>' };

export function LevelTest({ stages, onGo }) {
  const box = useRef(null), go = useRef(onGo); go.current = onGo;
  useEffect(() => {
    let live = true; const el = box.current;
    window.ST = stages.map((s) => ({ c: s.color, k: s.key, e: s.emoji }));
    window.motVaoBac = (l) => go.current(l);
    if (stages.length >= 9) load('luyen/test.js').then(() => { if (!live) return; el.innerHTML = ''; window.MotTestMount(el); }, () => {});
    return () => { live = false; const d = document.getElementById('ttD'); if (d) { if (d.open) d.close(); d.remove(); } };
  }, [stages]);
  return <div className="sk jr tt-khung" ref={box} />;
}
