// Trang chủ 5 phần: khoá học, ôn tập, kho tài liệu, lộ trình, cộng đồng (giao diện lấy từ bản HTML mới)
import { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { navigate } from '../router.jsx';
import { communityOf } from '../services/model.js';
import html from '../home/home.html?raw';
import '../home/home.css';

const K = { fp: 'fbPage', fg: 'fbGroup', zl: 'zalo', tt: 'tiktok', ig: 'instagram' };

export default function Home() {
  const { content, tier } = useApp();
  const root = useRef(null);
  const paid = tier === 'student' || tier === 'staff';

  // ô cộng đồng: có link trong CMS thì bấm là mở thẳng kênh
  useEffect(() => {
    const el = root.current, list = communityOf(content.settings).platforms;
    for (const [c, k] of Object.entries(K)) {
      const b = el.querySelector('.mx-' + c + '>button'), p = list.find((x) => x.k === k);
      if (b && p && p.url) b.dataset.url = p.url;
    }
    const plan = content.settings.plan;
    const price = el.querySelector('.gi b');
    if (plan && plan.price && price) price.textContent = Number(plan.price).toLocaleString('vi-VN') + 'đ';
    const reg = el.querySelector('#tcReg span'); if (reg) reg.textContent = paid ? 'Vào học tiếp' : 'Đăng ký ngay';
  }, [content.settings, paid]);

  const onClick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'tcReg') { navigate(paid ? '/khoa-hoc' : '/nang-cap'); return; }
    if (b.dataset.url) { window.open(b.dataset.url, '_blank', 'noopener'); return; }
    if (b.dataset.hsk) { const s = content.stages[+b.dataset.hsk]; sessionStorage.setItem('mot-toi-chang', s ? s.id : ''); navigate('/lo-trinh'); return; }
    if (b.dataset.nav) navigate('/' + b.dataset.nav.slice(1));
  };
  return <div ref={root} onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />;
}
