// Trò chơi “Mọt chạy đường nghe”: game luyện nghe chạy trong khung riêng (public/games/), ai cũng chơi được.
import { useEffect, useRef, useState } from 'react';
import { Link } from '../router.jsx';

export const GAME_SRC = 'games/mot-chay-duong-nghe.html?embed=1&v=20261214c';

export default function GameRun() {
  const fr = useRef(null);
  const [h, setH] = useState(0);
  // khung game báo chiều cao thật để không thừa khoảng trống bên dưới
  useEffect(() => {
    const on = (e) => { if (fr.current && e.source === fr.current.contentWindow && e.data && e.data.motGame === 'h') setH(Math.ceil(e.data.h)); };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, []);
  return (
    <section className="game-pg">
      <div className="game-top">
        <Link to="/on-tap" className="game-back">‹ Ôn tập</Link>
        <div>
          <h2>Mọt chạy đường nghe</h2>
          <p>Nghe câu tiếng Trung rồi rẽ vào làn có biển đúng. Nên đeo tai nghe nhé!</p>
        </div>
      </div>
      <iframe ref={fr} className="game-fr" style={h ? { height: h } : undefined} src={GAME_SRC} title="Trò chơi Mọt chạy đường nghe" allow="autoplay; fullscreen" />
    </section>
  );
}
