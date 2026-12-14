// Các tính năng luyện tập (Ôn tập, Pinyin, Luyện thi HSK, Luyện gõ, Shadowing, HSKK, Khoá học, Cộng đồng, Bài học)
// chạy bằng mã gốc của bản HTML, nạp khi cần từ public/legacy/ (dữ liệu nặng tách thành gói, chỉ tải khi mở đúng trang).
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { navigate } from '../router.jsx';
import { giftOf } from '../services/model.js';

export const LG_V = '20261201a';
let loading = null;

// Thẻ “Phần 5 · Trò chơi” trên trang Ôn tập: thêm từ React để không mất khi tạo lại engine.js từ bản HTML gốc
const GAME_CARD = `<article class="ot-card ot-game">
<div class="ot-ch c5"><span class="ot-no">PHẦN 5 · TRÒ CHƠI</span><span class="ot-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="13" cy="4.5" r="2"/><path d="M10 21l2.5-5.5L10 12l3.5-4 2.5 3.5h3.5M12.5 15.5L16 21M13.5 8L8 9.5 6 13"/></svg></span></div>
<div class="ot-cb">
<h3>MỌT CHẠY ĐƯỜNG NGHE</h3>
<p>Nghe câu tiếng Trung, rồi rẽ vào làn có biển đúng trước khi tới nơi. Chọn sai là gặp đá lăn, lửa cháy, lợn rừng!</p>
<div class="ot-tiles" aria-hidden="true"><span>苹果</span><span>几岁</span><span>多少钱</span><span>去哪儿</span></div>
<ul class="ot-li"><li>Luyện nghe từ và câu HSK1–3 bằng file nghe thật</li><li>3 mạng, combo điểm, kỷ lục cá nhân</li><li>Sai câu nào có thẻ giải thích và nghe lại câu đó</li></ul>
<div class="ot-btns"><button type="button" class="solid" data-nav="#/tro-choi-nghe">Chơi ngay ›</button></div>
</div>
</article>`;
function addGameCard() {
  const g = document.querySelector('#lg .ot-grid');
  if (g && !g.querySelector('.ot-game')) g.insertAdjacentHTML('beforeend', GAME_CARD);
}

/** Nạp engine (một lần). bank: thông tin chuyển khoản lấy từ CMS */
export function loadLegacy(bank, comm) {
  if (comm) window.__MOT_COMM = comm;
  if (bank) window.__MOT_BANK = { name: bank.name || '', number: bank.number || '', owner: bank.owner || '', qr: bank.qr || '' };
  if (window.__lgReady) return Promise.resolve();
  if (loading) return loading;
  window.__LG_V = LG_V;
  window.__LG_BASE = 'legacy/';
  loading = new Promise((res, rej) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = 'legacy/lg.css?v=' + LG_V;
    document.head.appendChild(css);
    window.__lgOnReady = res;
    const s = document.createElement('script');
    s.src = 'legacy/engine.js?v=' + LG_V;
    s.onerror = () => { loading = null; rej(new Error('Không tải được phần luyện tập. Kiểm tra mạng rồi thử lại nhé.')); };
    document.head.appendChild(s);
  });
  return loading;
}

function Host({ path }) {
  const { content, setLibQuery, tier } = useApp();
  // tài khoản chưa là Học viên: ẩn nút vào bài học trên trang Khoá học
  useEffect(() => { window.__lgGuest = tier !== 'student' && tier !== 'staff'; const r = document.getElementById('lg'); if (r) r.classList.toggle('lg-guest', window.__lgGuest); }, [tier, path]);
  const slot = useRef(null);
  const [err, setErr] = useState('');
  const [ready, setReady] = useState(!!window.__lgReady);

  useEffect(() => {
    window.__motUpgrade = () => navigate('/nang-cap');
    window.__motLib = (k) => { setLibQuery && setLibQuery(k); navigate('/'); };
  }, [setLibQuery]);

  useEffect(() => {
    let alive = true, r = null;
    loadLegacy(content.settings.bank, Object.fromEntries(giftOf(content.settings).tasks.filter((t) => t.url).map((t) => [t.k, t.url]))).then(() => {
      if (!alive) return;
      r = document.getElementById('lg');
      if (r && slot.current) { slot.current.appendChild(r); r.classList.add('on'); r.classList.toggle('lg-guest', !!window.__lgGuest); }
      setReady(true);
      window.__lgRoute && window.__lgRoute();
      addGameCard();
    }, (e) => alive && setErr(e.message));
    return () => { alive = false; if (r) { r.classList.remove('on'); document.body.appendChild(r); } };
  }, [content.settings.bank]);

  useEffect(() => { if (ready && window.__lgRoute) window.__lgRoute(); if (ready) addGameCard(); }, [path, ready]);

  return (
    <div className="lg-slot" ref={slot}>
      {!ready && !err && <div className="lg-load"><span className="spin" />Đang tải phần luyện tập…</div>}
      {err && <section className="sk soon"><div className="soon-e">⚠️</div><h2>Chưa tải được</h2><p>{err}</p><div className="soon-a"><button className="btn-p" type="button" onClick={() => location.reload()}>Thử lại</button></div></section>}
    </div>
  );
}

export default function LegacyView({ path }) {
  return <Host path={path} />;
}
