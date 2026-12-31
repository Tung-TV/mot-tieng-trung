// Các trang luyện tập (Ôn tập, Pinyin, 214 bộ thủ, Luyện thi HSK, Luyện gõ, Shadowing, HSKK) chạy bằng mã gốc của
// bản HTML trong một khung riêng phủ kín trang: public/luyen (tạo bằng scripts/luyen/build.py).
// Khung có sẵn thanh đầu trang giống hệt web; tài khoản, ngân hàng, link cộng đồng lấy từ đây qua window.__mot.
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { navigate, syncHash } from '../router.jsx';
import { communityOf } from '../services/model.js';

export default function LegacyView({ path }) {
  const { content, user, tier, auth, setAuthOpen } = useApp();
  const frame = useRef(null);
  const [src] = useState(() => 'luyen/index.html#' + path.slice(1));
  const [ready, setReady] = useState(false);
  const bank = content.settings.bank || {};

  // đặt trước khi khung nạp mã (gán ngay lúc vẽ, không đợi effect)
  window.__mot = {
    go: navigate,
    sync: syncHash,
    bank: { name: bank.name, number: bank.number, owner: bank.owner, qr: /^(data:|https?:|\/)/.test(bank.qr || '') ? bank.qr : bank.qr ? '../' + bank.qr : '' },
    comm: Object.fromEntries(communityOf(content.settings).platforms.filter((p) => p.url).map((p) => [p.k, p.url])),
    user: user ? { name: user.name || '', ini: (user.name || '?').trim().charAt(0).toUpperCase() } : null,
    menu: () => (user ? [
      tier === 'staff' ? ['🛠️ Trang quản trị (CMS)', () => navigate('/admin')] : ['📚 Kho của tôi', () => navigate('/kho-cua-toi')],
      ...(tier === 'student' ? [['🪜 Lộ trình của tôi', () => navigate('/lo-trinh')]] : tier === 'staff' ? [] : [['🎓 Đăng ký Khoá học', () => navigate('/nang-cap')]]),
      ['Đăng xuất', () => auth.logout()],
    ] : [['Đăng nhập', () => setAuthOpen('login')], ['Tạo tài khoản', () => setAuthOpen('register')]]),
  };
  useEffect(() => { try { frame.current.contentWindow.motTK(); } catch { /* khung chưa nạp xong */ } }, [user]);

  // trang ngoài đổi địa chỉ (bấm link, nút Quay lại) → khung đi theo. Phải đưa địa chỉ đầy đủ: '#…' gọi từ đây sẽ tính theo trang ngoài
  useEffect(() => {
    try { const w = frame.current.contentWindow; if (w.MOT_V && w.location.hash !== '#' + path.slice(1)) w.location.replace(w.location.href.split('#')[0] + '#' + path.slice(1)); } catch { /* */ }
  }, [path]);
  useEffect(() => {
    document.documentElement.classList.add('co-khung');
    return () => { document.documentElement.classList.remove('co-khung'); delete window.__mot; };
  }, []);

  return (
    <>
      {!ready && <div className="lg-load"><span className="spin" />Đang tải phần luyện tập…</div>}
      <iframe ref={frame} className={'luyen' + (ready ? ' on' : '')} src={src} title="Luyện tập tiếng Trung" allow="microphone; autoplay; clipboard-write; fullscreen; encrypted-media; picture-in-picture" onLoad={() => setReady(true)} />
    </>
  );
}
