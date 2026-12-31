// Phần luyện tập của chặng Nhập môn: buổi 1–4 mở bảng Pinyin, buổi 5 học nét cơ bản, buổi 6 học 214 bộ thủ
// Bài tương tác buổi 5–6 là mã gốc của bản HTML (public/luyen/b56/b56.js, tạo bằng scripts/luyen/build.py)
import { useEffect, useRef, useState } from 'react';
import { load } from './RoadmapKit.jsx';

const PY = [['🗣️', 'Bảng phát âm Pinyin', 'Bấm từng ô để nghe mẫu rồi đọc lại thật to.', 'Mở Bảng Pinyin', '#pinyin'], ['🎧', 'Bài tập Pinyin', 'Nghe rồi chọn đúng âm tiết, thanh điệu.', 'Làm bài tập nghe', '#bai-tap-pinyin']];
const TABS = { 5: [['Luyện viết', '✍️ Luyện viết', '#f0b86e'], ['Bài tập', '🧩 Bài tập', '#a9c06a']], 6: [['Viết bộ thủ', '✍️ Luyện viết', '#f0b86e'], ['Luyện tập', '🧩 Luyện tập', '#a9c06a']] };

export const hasStartPart = (n) => n >= 1 && n <= 6;

export default function StartPart({ n }) {
  const tabs = TABS[n];
  const [tab, setTab] = useState(tabs ? tabs[0][0] : '');
  const [bad, setBad] = useState(false);
  const box = useRef(null);
  useEffect(() => { setTab(TABS[n] ? TABS[n][0][0] : ''); }, [n]);
  useEffect(() => {
    if (!tab) return undefined;
    let live = true; setBad(false);
    load('luyen/b56/b56.js').then(() => { if (live && box.current) window.B56.mount(box.current, tab); }, () => live && setBad(true));
    return () => { live = false; };
  }, [tab, n]);
  const cards = n === 6 ? [['🈳', 'Bảng 214 bộ thủ', 'Xem hình minh hoạ, ý nghĩa và chơi đoán bộ thủ.', 'Mở thế giới bộ thủ', '#bo-thu']] : tabs ? [] : PY;
  return (
    <section className="sk ot2">
      <h2 className="ot2-h">📝 Luyện tập buổi {n}</h2>
      {cards.length > 0 && <div className="st-g">{cards.map(([e, t, d, b, h]) => <div key={h} className="st-c"><b>{e} {t}</b><p>{d}</p><a className="btn-p" href={h}>{b} ›</a></div>)}</div>}
      {tabs && <div className="lsn-t" role="tablist">{tabs.map(([k, t, c]) => <button key={k} type="button" role="tab" aria-selected={tab === k} style={{ '--c': c }} onClick={() => setTab(k)}>{t}</button>)}</div>}
      {tabs && (bad ? <p className="muted">Chưa tải được bài luyện, bạn kiểm tra mạng rồi mở lại trang nhé.</p> : <div key={n + tab} ref={box} />)}
    </section>
  );
}
