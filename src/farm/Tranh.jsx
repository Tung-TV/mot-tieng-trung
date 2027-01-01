// Tranh ra mắt khi linh thú huyền thoại hoá hình người: kèm tính cách và câu nói riêng.
import { Hop } from './Hop.jsx';
import { Nghia } from './Nghia.jsx';
import { PETS } from './save.js';
import { THOAI, cau, noiCau } from './thoai.js';
import phuong from './tranh/phuong.webp?url';
import kylan from './tranh/kylan.webp?url';

const TRANH = { phuong, kylan };
export function Tranh({ loai, onClose }) {
  const t = TRANH[loai], c = cau(loai, 'hoa'); if (!t) return null;
  return (
    <Hop title={PETS[loai].ten + ' hoá hình'} onClose={onClose}>
      <div className="nt-tranh"><img src={t} width="1024" height="1024" alt={PETS[loai].ten + ' bên cạnh hình người của mình'} /></div>
      <div className="nt-tranh-chu"><button type="button" onClick={() => noiCau(c)} aria-label="Nghe lại câu nói">🔊 <b lang="zh">{c.z}</b></button><p>{c.p}</p><Nghia v={c.v} /><small>{THOAI[loai].tinh}</small></div>
    </Hop>
  );
}
