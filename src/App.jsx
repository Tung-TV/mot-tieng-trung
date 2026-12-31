import { Suspense, lazy, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext.jsx';
import { isLegacy, useRoute } from './router.jsx';
import LegacyView from './pages/LegacyView.jsx';
import Lesson from './pages/Lesson.jsx';
import Course from './pages/Course.jsx';
import Community from './pages/Community.jsx';
import GameRun from './pages/GameRun.jsx';
import FarmLock from './pages/FarmLock.jsx';
import { Header, TopNav, Banner } from './components/Header.jsx';
import { AuthModal, ConfirmDialog, Toasts } from './components/Overlays.jsx';
import Home from './pages/Home.jsx';
import Library from './pages/Library.jsx';
import Roadmap from './pages/Roadmap.jsx';
import MyLibrary from './pages/MyLibrary.jsx';
import ComingSoon from './pages/ComingSoon.jsx';
import AdminLayout from './admin/AdminLayout.jsx';
import StageDetail from './pages/StageDetail.jsx';
import Upgrade, { UpgradeModal } from './pages/Upgrade.jsx';
import { SupportFab } from './components/Support.jsx';
import { PlacementFab } from './components/Placement.jsx';
import { canLearn } from './services/model.js';

// Nông trại và thú cưng chỉ dành cho Học viên nên tách riêng, người khác không phải tải.
// Web vừa cập nhật mà trang còn mở bản cũ thì tệp cũ không còn: báo tải lại chứ không để trắng trang.
const TaiLai = () => <section className="sk soon"><div className="soon-e">🔄</div><h2>Chưa mở được nông trại</h2><p>Web vừa được cập nhật hoặc mạng yếu, bạn tải lại trang nhé.</p><div className="soon-a"><button className="btn-p" type="button" onClick={() => location.reload()}>Tải lại</button></div></section>;
const Farm = lazy(() => import('./pages/Farm.jsx').catch(() => ({ default: TaiLai })));
const PetGuide = lazy(() => import('./components/PetGuide.jsx').then((m) => ({ default: m.PetGuide })).catch(() => ({ default: () => null })));

const TITLES = { '/': 'Học tiếng Trung từ số 0', '/kho': 'Kho tài liệu', '/bo-thu': 'Học 214 bộ thủ', '/lo-trinh': 'Lộ trình học', '/kho-cua-toi': 'Kho của tôi', '/on-tap': 'Ôn tập', '/cong-dong': 'Cộng đồng', '/nang-cap': 'Đăng ký Khoá học', '/khoa-hoc': 'Khóa học HSK1–6', '/pinyin': 'Bảng Pinyin', '/bai-tap-pinyin': 'Bài tập Pinyin', '/thi-hsk': 'Luyện thi HSK', '/luyen-go': 'Luyện gõ từ vựng', '/shadowing': 'Luyện shadowing', '/hskk-so-cap': 'HSKK sơ cấp', '/hskk-trung-cap': 'HSKK trung cấp', '/hskk-cao-cap': 'HSKK cao cấp', '/cau-shadowing': '600 câu Shadowing', '/dia-diem-thi': 'Địa điểm thi HSK', '/tro-choi-nghe': 'Trò chơi luyện nghe', '/nong-trai': 'Nông trại' };

function Shell() {
  const { content, error, user } = useApp();
  const path = useRoute();
  const isAdmin = path === '/admin' || path.startsWith('/admin/');

  useEffect(() => {
    document.title = 'Mọt Tiếng Trung - ' + (isAdmin ? 'Quản trị' : TITLES[path] || TITLES[path.replace(/(-\d+)+$/, '')] || (path.startsWith('/lo-trinh/') ? 'Chi tiết chặng' : /^\/bai-hoc/.test(path) ? 'Bài học' : /^\/(de-thi|lam-bai|thi-hsk)/.test(path) ? 'Thi thử HSK' : 'Kho tài liệu'));
    if (!isAdmin && !/^\/(lam-bai|de-thi)/.test(path)) window.scrollTo(0, 0);
  }, [path, isAdmin]);

  if (error) return <div className="page"><section className="sk soon"><div className="soon-e">⚠️</div><h2>Không tải được dữ liệu</h2><p>{error}</p><div className="soon-a"><button className="btn-p" type="button" onClick={() => location.reload()}>Thử lại</button></div></section></div>;
  if (!content) return <div className="boot"><img src="assets/logo.jpg" alt="" /><span>Đang tải…</span></div>;

  let page;
  if (isAdmin) page = <AdminLayout path={path} />;
  else if (path === '/') page = <Home />;
  else if (path === '/kho') page = <Library />;
  else if (path === '/lo-trinh') page = <Roadmap />;
  else if (path.startsWith('/lo-trinh/')) page = <StageDetail id={decodeURIComponent(path.slice('/lo-trinh/'.length))} />;
  else if (path === '/kho-cua-toi') page = <MyLibrary />;
  else if (path === '/nang-cap') page = <Upgrade />;
  else if (/^\/bai-hoc\/\d+\/\d+$/.test(path)) { const [, , lv, n] = path.split('/'); page = <Lesson key={path} lv={+lv} n={+n} />; }
  else if (path === '/khoa-hoc') page = <Course />;
  else if (path === '/cong-dong') page = <Community />;
  else if (path === '/tro-choi-nghe') page = <GameRun />;
  else if (path === '/nong-trai') page = canLearn(user) ? <Suspense fallback={<section className="sk soon"><p>Đang mở nông trại…</p></section>}><Farm /></Suspense> : <FarmLock />;
  else if (isLegacy(path)) page = <LegacyView path={path} />;
  else page = <ComingSoon path={path} />;

  return (
    <div className={'page' + (isAdmin ? ' page-adm' : '')}>
      <Header path={path} />
      {!isAdmin && <TopNav path={path} />}
      {!isAdmin && path === '/' && <Banner />}
      {page}
      {!isAdmin && <footer className="foot">© {new Date().getFullYear()} Mọt Tiếng Trung · Tài liệu miễn phí cho người tự học · <a href="privacy.html">Quyền riêng tư</a> · <a href="terms.html">Điều khoản</a></footer>}
      <AuthModal />
      <UpgradeModal />
      {!isAdmin && <SupportFab />}
      {!isAdmin && path !== '/nong-trai' && <PlacementFab />}
      {!isAdmin && canLearn(user) && <Suspense fallback={null}><PetGuide path={path} /></Suspense>}
      <ConfirmDialog />
      <Toasts />
    </div>
  );
}

export default function App() {
  return <AppProvider><Shell /></AppProvider>;
}
