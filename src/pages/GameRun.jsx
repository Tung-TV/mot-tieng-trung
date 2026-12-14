// Trò chơi “Mọt chạy đường nghe”: game luyện nghe chạy trong khung riêng (public/games/), ai cũng chơi được.
import { useEffect, useRef, useState } from 'react';
import { Link } from '../router.jsx';
import { useApp } from '../context/AppContext.jsx';

export const GAME_SRC = 'games/mot-chay-duong-nghe.html?embed=1&v=20261214h';

export default function GameRun() {
  const fr = useRef(null);
  const [h, setH] = useState(0);
  const { content } = useApp();
  const cfg = (content && content.settings && content.settings.gameListen) || null;
  // gửi cấu hình CMS › Game nghe sang khung game (bộ câu tự soạn, bật/tắt bộ có sẵn, số câu mỗi lượt)
  const send = () => { const w = fr.current && fr.current.contentWindow; if (w) w.postMessage({ motGameCfg: cfg }, location.origin); };
  useEffect(() => { send(); }, [cfg]); // eslint-disable-line react-hooks/exhaustive-deps
  // khung game báo chiều cao thật để không thừa khoảng trống bên dưới
  useEffect(() => {
    const on = (e) => { if (!fr.current || e.source !== fr.current.contentWindow || !e.data) return; if (e.data.motGame === 'h') setH(Math.ceil(e.data.h)); if (e.data.motGame === 'cfg?') send(); };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [cfg]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="game-pg">
      <div className="game-top">
        <Link to="/on-tap" className="game-back">‹ Ôn tập</Link>
        <div>
          <h2>Mọt chạy đường nghe</h2>
          <p>Nghe câu tiếng Trung rồi rẽ vào làn có biển đúng. Nên đeo tai nghe nhé!</p>
        </div>
      </div>
      <iframe ref={fr} onLoad={send} className="game-fr" style={h ? { height: h } : undefined} src={GAME_SRC} title="Trò chơi Mọt chạy đường nghe" allow="autoplay; fullscreen" />
    </section>
  );
}
