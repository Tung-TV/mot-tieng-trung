// Cửa nông trại: chỉ Học viên (và người quản trị) mới vào. Người khác thấy trang này, không tải phần game.
import { useApp } from '../context/AppContext.jsx';

export default function FarmLock() {
  const { user, setAuthOpen } = useApp();
  return (
    <section className="sk soon">
      <div className="soon-e">🔒</div>
      <h2>Nông trại dành cho Học viên</h2>
      <p>Trồng cây, ghép chữ và nuôi thú cưng cùng Mọt. {user ? 'Đăng ký Khoá học để mở nông trại.' : 'Nếu đã là Học viên, bạn đăng nhập để vào nhé.'}</p>
      <div className="soon-a">
        {!user && <button className="btn-p" type="button" onClick={() => setAuthOpen('login')}>Đăng nhập</button>}
        <a className={user ? 'btn-p' : 'btn-s'} href="#/nang-cap">Đăng ký Khoá học</a>
      </div>
    </section>
  );
}
