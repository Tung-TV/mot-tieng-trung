import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { hrefOf, navigate } from '../router.jsx';
import { ROLE_LABEL } from '../services/util.js';
import '../styles/farm-link.css';
import { NotificationBell } from './Notifications.jsx';

const NAV = [
  { r: '/kho', cls: 'n1', s: '--bg1:#d6e9fd;--bg2:#b9d8f8;--tc:#1f4f9a;--sc:#c1440e', ck: '#3b82d6', b: ['KHO TÀI LIỆU', 'TIẾNG TRUNG'], sm: 'MIỄN PHÍ 100%', img: 'nav1', sh: 'Tài liệu' },
  { r: '/lo-trinh', cls: 'n2', s: '--bg1:#fde5b8;--bg2:#fbd08a;--tc:#b3541a;--sc:#5a3a1a', ck: '#f0a030', b: ['LỘ TRÌNH HỌC', 'TIẾNG TRUNG'], sm: 'DÀNH CHO NGƯỜI MỚI', img: 'nav2', sh: 'Lộ trình' },
  { r: '/khoa-hoc', cls: 'n5', s: '--bg1:#ef4b3a;--bg2:#b3241b;--tc:#fff;--sc:#fff', ck: '#ffd24a', b: ['KHÓA HỌC', 'HSK 1–6'], sm: 'Chỉ 1K/ngày', hot: true, emoji: '🎓', sh: 'Khóa học' },
  { r: '/on-tap', cls: 'n3', s: '--bg1:#d8f3d3;--bg2:#bde8b6;--tc:#1f7a2f;--sc:#2f5d34', ck: '#3fae49', b: ['ÔN TẬP', 'TIẾNG TRUNG'], sm: 'Luyện từ vựng, nghe, nói, đọc, viết', img: 'nav3', sh: 'Ôn tập' },
  { r: '/cong-dong', cls: 'n4', s: '--bg1:#f1dcf8;--bg2:#e4c3f1;--tc:#7b2f9c;--sc:#7b2f9c', ck: '#a855c7', b: ['CỘNG ĐỒNG', 'HỌC TIẾNG TRUNG'], sm: 'GIAO LƯU & CHIA SẺ', img: 'nav4', sh: 'Cộng đồng' },
];
// trang luyện tập thuộc mục Ôn tập; bài học thuộc Lộ trình
const navKey = (p) => (/^\/bai-hoc/.test(p) ? '/khoa-hoc' : /^\/(on-tap|bo-thu|luyen-go|shadowing|pinyin|bai-tap-pinyin|thi-hsk|dia-diem-thi|hskk|cau-shadowing|de-thi|lam-bai|tro-choi)/.test(p) ? '/on-tap' : p);
const navOn = (p, r) => { const k = navKey(p); return k === r || (r !== '/' && k.startsWith(r + '/')); };
const styleObj = (s) => Object.fromEntries(s.split(';').map((x) => x.split(':')));

export function Header({ path }) {
  const { user, auth, setAuthOpen, content, tier } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const img = content.settings.images;

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('click', close); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', esc); };
  }, []);
  const go = (fn) => () => { setOpen(false); fn(); };

  return (
    <header className="topbar">
      <a className="brand" href="#/" aria-label="Mọt Tiếng Trung - Trang chủ"><img src={img.logo} alt="Mọt Tiếng Trung - Kho tài liệu tự học" /></a>
      <div className="acct">
        {(tier === 'student' || tier === 'staff') && <a className="farm-lk" href="#/nong-trai" aria-label="Nông trại" aria-current={path === '/nong-trai' ? 'page' : undefined}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3a1d1a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21v-9" /><path d="M12 13C12 8 8.500 6 4 6c0 5 3 7.500 8 7" /><path d="M12 11c0-4.500 3-7 8-7 0 5-3 7.500-8 7" /><path d="M6 21h12" /></svg>
          <span>Nông trại</span>
        </a>}
        <a className="com" href="#/cong-dong">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" /><circle cx="17" cy="9" r="2.4" /><path d="M17.5 14.2c2.2.3 3.5 2 3.5 4.3" /></svg>
          Cộng đồng
        </a>
        <NotificationBell />
        <div className="me" ref={ref}>
          <button className={'avatar' + (user ? ' in' : '')} type="button" aria-haspopup="true" aria-expanded={open} aria-label="Tài khoản" onClick={() => setOpen((o) => !o)}>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="#8a6a3a" aria-hidden="true"><circle cx="12" cy="8.5" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" /></svg>
            <span className="ini">{user ? (user.name || '?').trim().charAt(0).toUpperCase() : ''}</span>
            {user && user.avatar && <img className="pic" src={user.avatar} alt="" referrerPolicy="no-referrer" />}
          </button>
          {open && (
            <div className="menu">
              {user ? (
                <>
                  <b>Xin chào, {user.name}!<small className="role-tag">{ROLE_LABEL[user.role === 'student' && tier !== 'student' ? 'member' : user.role]}</small></b>
                  {tier === 'student' && user.studentUntil && <small className="muted">Học viên đến {new Date(user.studentUntil).toLocaleDateString('vi-VN')}</small>}
                  {tier === 'staff' ? (
                    <button type="button" onClick={go(() => navigate('/admin'))}>🛠️ Trang quản trị (CMS)</button>
                  ) : (
                    <>
                      <button type="button" onClick={go(() => navigate('/kho-cua-toi'))}>📚 Kho của tôi</button>
                      {tier === 'student'
                        ? <button type="button" onClick={go(() => navigate('/lo-trinh'))}>🪜 Lộ trình của tôi</button>
                        : <button type="button" className="menu-up" onClick={go(() => navigate('/nang-cap'))}>🎓 Đăng ký Khoá học</button>}
                    </>
                  )}
                  <button type="button" onClick={go(() => auth.logout())}>Đăng xuất</button>
                </>
              ) : (
                <>
                  <b>Bạn chưa đăng nhập</b>
                  <button type="button" onClick={go(() => setAuthOpen('login'))}>Đăng nhập</button>
                  <button type="button" onClick={go(() => setAuthOpen('register'))}>Tạo tài khoản</button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export function TopNav({ path }) {
  const { content } = useApp();
  const img = content.settings.images;
  return (
    <nav className="topnav" aria-label="Chuyên mục">
      {NAV.map((n) => (
        <a key={n.r} aria-current={navOn(path, n.r) ? 'page' : undefined} className={'nv ' + n.cls + (navOn(path, n.r) ? ' on' : '')} href={hrefOf(n.r)} style={styleObj(n.s)}>
          <i className="ck" style={{ background: n.ck }}>✓</i>
          <span><b>{n.b[0]}<br />{n.b[1]}</b>{n.hot ? <small className="n5-pill"><span className="fire" aria-hidden="true">🔥</span> {n.sm}</small> : <small>{n.sm}</small>}</span>
          {n.emoji ? <span className="nv-e" aria-hidden="true">{n.emoji}{n.hot && <em className="hotb">HOT</em>}</span> : <img src={img[n.img]} alt="" />}
          <em className="nv-sh">{n.sh}</em>
        </a>
      ))}
    </nav>
  );
}

export function Banner() {
  const { content } = useApp();
  return (
    <section className="banner" aria-label="Mọt Tiếng Trung">
      {/* chữ đã nằm sẵn trong ảnh banner (2 ảnh ghép), không đè chữ HTML lên nữa */}
      <img src={content.settings.images.banner} alt="17 tuổi tự học tiếng Trung, đỗ HSK5. Từ 1 đứa không biết một chữ tiếng Trung nào, mình đã tự tin giao tiếp tiếng Trung chỉ trong 5 tháng." />
    </section>
  );
}
