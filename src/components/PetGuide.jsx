// Pet dẫn đường: đi lại ở mép dưới mọi trang, nhắc bài học hôm nay, chúc mừng khi học xong một bài và mở tập truyện mới.
// Chỉ Học viên đã ấp nở pet mới thấy. Tự ẩn khi thi, chơi game, ở nông trại; ở trang bài học chỉ chạy ra khi vừa học xong.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { navigate } from '../router.jsx';
import { lessonState, levelName, stageLevel } from '../services/model.js';
import { say } from '../services/speech.js';
import { Hop, Svg } from '../farm/Hop.jsx';
import { hinhPet, khungPet } from '../farm/petArt.js';
import { Rong } from '../farm/Rong.jsx';
import { beNgang, useBay } from '../farm/bay.js';
import { beMot, useLuon } from '../farm/luon.js';
import { useMay } from '../farm/may.js';
import { PETS, bacCua, doc, ghi, gioNay, ngay } from '../farm/save.js';
import { QUA_TAP, TRUYEN } from '../farm/story.js';
import '../styles/farm.css';
import '../styles/pet.css';

const TAT = 'mot_pet_tat', MAT = { mot: '🐞', tho: '🐰', rong: '🐲' };
const AN = /^\/(admin|nong-trai|lam-bai|de-thi|tro-choi|thi-hsk-)/;

/** Bài nên học tiếp: bài đang dở gần nhất → bài kế trong cùng cấp → bài đầu tiên chưa xong */
export function baiTiep(stages, progress) {
  const ds = [];
  for (const s of stages || []) { const lv = stageLevel(s); if (lv != null) (s.lessons || []).forEach((b, i) => ds.push({ id: lv + '-' + (i + 1), lv, n: i + 1, ten: Array.isArray(b) ? b[0] : (b && b.t) || String(b || ''), cap: levelName(s, lv) })); }
  const xong = (b) => lessonState(progress, b.id) === 'done', so = ds.filter(xong).length;
  const l = progress && progress.lastLesson, id = l && (typeof l === 'string' ? l : l.id || (l.lv != null ? l.lv + '-' + l.n : ''));
  const k = ds.findIndex((b) => b.id === id);
  const bai = k >= 0 ? (xong(ds[k]) ? ds.slice(k + 1).find((b) => !xong(b)) : ds[k]) : null;
  return { so, bai: bai || ds.find((b) => !xong(b)) || null };
}

export function PetGuide({ path }) {
  const { user, tier, content, progress, store } = useApp(), duoc = !!user && (tier === 'student' || tier === 'staff');
  useMay(store, duoc ? user : null);
  if (!duoc || AN.test(path)) return null;
  return <Di key={user.id} user={user} path={path} stages={content.stages} progress={progress} />;
}

function Di({ user, path, stages, progress }) {
  const [s, setS] = useState(() => doc(user));
  useEffect(() => { const on = () => setS(doc(user)); on(); window.addEventListener('storage', on); window.addEventListener('mot-nt-moi', on); return () => { window.removeEventListener('storage', on); window.removeEventListener('mot-nt-moi', on); }; }, [user, path]);
  const { so, bai } = useMemo(() => baiTiep(stages, progress), [stages, progress]);
  const truoc = useRef(so);
  const [noi, setNoi] = useState(''); // '' | nhac | xong
  const [truyen, setTruyen] = useState(false);
  const [tat, setTat] = useState(() => { try { return localStorage.getItem(TAT) === '1'; } catch { return false; } }); // người dùng tắt thú cưng trên web
  const [ngu, setNgu] = useState(() => { try { return sessionStorage.getItem('mot_pet_ngu') === '1'; } catch { return false; } });
  const [x, setX] = useState(12);
  const [di, setDi] = useState('');
  const trongBai = /^\/bai-hoc/.test(path);
  const moi = Math.max(0, Math.min(so, TRUYEN.length) - (s.tap_truyen || 0));
  const bac = bacCua(s.diem);
  const html = useMemo(() => (s.pet === 'tho' ? hinhPet(s.pet, bac, s.mon) : ''), [s.pet, bac, s.mon]);

  useEffect(() => { if (!window.MOT_THU) return undefined; const f = () => { setNoi(''); setNgu(false); }; addEventListener('mot-lam', f); return () => removeEventListener('mot-lam', f); }, []); // bản thử: nút xem động tác
  // vừa học xong thêm một bài
  useEffect(() => { if (so > truoc.current) { setNgu(false); setNoi('xong'); } truoc.current = so; }, [so]);
  // mỗi lần mở web nhắc bài một lần
  useEffect(() => {
    let da = false; try { da = sessionStorage.getItem('mot_pet_nhac') === '1'; } catch { /* */ }
    if (da || tat || ngu || trongBai || !bai) return undefined;
    const t = setTimeout(() => { setNoi((v) => v || 'nhac'); try { sessionStorage.setItem('mot_pet_nhac', '1'); } catch { /* */ } }, 2500);
    return () => clearTimeout(t);
  }, [trongBai, !bai, tat]); // eslint-disable-line react-hooks/exhaustive-deps
  // thỉnh thoảng đi dạo dọc mép dưới, chừa góc phải cho nút hỗ trợ
  useEffect(() => {
    if (s.pet !== 'tho' || ngu || noi || truyen || trongBai || matchMedia('(prefers-reduced-motion:reduce)').matches) return undefined;
    let t2; const t = setInterval(() => {
      if (document.hidden) return;
      const den = 12 + Math.random() * Math.max(0, innerWidth - 330);
      setX((cu) => { setDi(den < cu ? 'di trai' : 'di'); return den; }); clearTimeout(t2); t2 = setTimeout(() => setDi(''), 4600);
    }, 11000);
    return () => { clearInterval(t); clearTimeout(t2); setDi(''); };
  }, [s.pet, ngu, noi, truyen, trongBai]);
  // rồng thì bay lượn quanh khung màn hình, mỏi thì ngủ trên banner
  const khung = useRef(null), than = useRef(null);
  const bay = useBay(khung, than, { co: !tat && s.pet === 'rong' && !(trongBai && noi !== 'xong' && !truyen), bac, ngu, noi, truyen, ao: s.mac === 'aogam' });
  const luon = useLuon(khung, than, { co: !tat && s.pet === 'mot' && !(trongBai && noi !== 'xong' && !truyen), bac, ngu, noi, truyen });

  if (!s.pet) return null;
  const doiTat = () => { const v = !tat; setTat(v); setNoi(''); try { localStorage.setItem(TAT, v ? '1' : ''); } catch { /* */ } };
  const nut = <button type="button" role="switch" aria-checked={!tat} className={'ptg-tat' + (tat ? ' tat' : '')} aria-label={PETS[s.pet].ten + ' trên web'} title={(tat ? 'Bật ' : 'Tắt ') + PETS[s.pet].ten + ' trên web'} onClick={doiTat}><span className="mat" aria-hidden="true">{MAT[s.pet]}</span><i aria-hidden="true" /></button>;
  if (tat || (trongBai && noi !== 'xong' && !truyen)) return nut;
  const ten = PETS[s.pet].ten, doi = s.an !== ngay(gioNay(s));
  const datNgu = (v) => { setNgu(v); setNoi(''); try { sessionStorage.setItem('mot_pet_ngu', v ? '1' : ''); } catch { /* */ } };
  const moTruyen = () => {
    if (moi) { const a = doc(user), b = { ...a, xu: a.xu + moi * QUA_TAP, tap_truyen: (a.tap_truyen || 0) + moi }; ghi(user, b); setS(b); }
    setNoi(''); setTruyen(true);
  };
  const vaoHoc = () => { setNoi(''); navigate(`/bai-hoc/${bai.lv}/${bai.n}`); };
  const lop = noi === 'xong' ? 'vui nhay' : ngu ? 'ngu' : di ? 'di' : doi && !noi ? 'doi' : 'vui';
  const trai = noi ? Math.min(x, Math.max(8, innerWidth - 310)) : ngu ? 8 : x;
  const rong = s.pet !== 'tho', mot = s.pet === 'mot', nguRoi = ngu || (mot ? luon : bay) === 'ngu', ao = s.mac === 'aogam';
  const dang = mot ? luon || (ngu ? 'vui' : lop.split(' ')[0]) : (bay === 'di' && bac > 1 ? '' : bay) || lop.split(' ')[0];
  return (
    <>
      {nut}
      <div ref={khung} className={rong ? 'ptg rg' + (!mot && bay === 'di' && bac > 1 ? ' dangbay' : '') : 'ptg' + (ngu ? ' nho' : '') + (noi || ngu ? ' dung' : '') + (/trai/.test(di) ? ' trai' : '')} style={rong ? { width: mot ? beMot(bac) : beNgang(bac, ao) } : { transform: `translateX(${trai}px)` }}>
        {noi && (
          <div className="ptg-noi" role="status">
            <button type="button" className="nt-x" aria-label="Đóng" onClick={() => setNoi('')}>×</button>
            {noi === 'xong' ? <><p className="z" lang="zh">太棒了！</p><p>Tài bàng le! Bạn vừa học xong một bài.{moi > 0 && <> Đã mở khoá <b>tập {(s.tap_truyen || 0) + 1}: {TRUYEN[s.tap_truyen || 0].t}</b>.</>}</p></>
              : <><p className="z" lang="zh">{doi ? '我饿了。' : '今天学什么？'}</p><p>{doi ? 'Wǒ è le. Mình đói rồi!' : 'Jīntiān xué shénme? Hôm nay học gì?'}</p>{bai ? <p>Hôm nay mình học <b>{bai.cap}, bài {bai.n}: {bai.ten}</b> nhé.</p> : <p>Bạn đã học hết các bài rồi!</p>}</>}
            {noi !== 'xong' && moi > 0 && <small>Có {moi} tập truyện mới chưa đọc.</small>}
            <div className="ptg-nut">
              {noi === 'xong' && moi > 0 ? <button type="button" className="nt-btn" onClick={moTruyen}>📖 Đọc tiếp truyện</button> : bai && <button type="button" className="nt-btn" onClick={vaoHoc}>Vào học</button>}
              {noi === 'xong' ? bai && moi > 0 && <button type="button" className="nt-btn phu" onClick={vaoHoc}>Bài tiếp theo</button> : <button type="button" className="nt-btn phu" onClick={moTruyen}>📖 Truyện</button>}
              {noi !== 'xong' && <button type="button" className="nt-btn phu" onClick={() => { setNoi(''); navigate('/nong-trai'); }}>{doi ? '🍚 Cho ăn' : '🌱 Nông trại'}</button>}
              {noi !== 'xong' && <button type="button" className="nt-btn phu" onClick={() => datNgu(true)}>😴 Cho đi ngủ</button>}
              {noi !== 'xong' && <button type="button" className="nt-btn phu" onClick={doiTat}>🙈 Tắt trên web</button>}
            </div>
          </div>
        )}
        <button type="button" className="ptg-thu" ref={than} aria-label={nguRoi ? 'Gọi ' + ten + ' dậy' : 'Nói chuyện với ' + ten} onClick={() => { if (ngu) datNgu(false); else setNoi(noi ? '' : 'nhac'); }}>
          {rong ? <Rong loai={s.pet} bac={bac} act={dang} ao={ao} bong={!(mot && luon === 'di' && bac > 1)} className={'rong' + (/nhay/.test(lop) && !bay && !luon ? ' nhay' : '')} /> : <Svg viewBox={khungPet(s.pet, bac)} className={'pet ' + lop} html={html} />}
        </button>
        {moi > 0 && !noi && !ngu && <span className="ptg-cham" aria-hidden="true">{moi}</span>}
      </div>
      {truyen && (
        <Hop title="Cuốn sách mất chữ" onClose={() => setTruyen(false)}>
          <p className="nt-ghi">Học xong mỗi bài là mở thêm một tập, tặng kèm {QUA_TAP} xu nông trại.</p>
          <div className="tr-ds">
            {TRUYEN.slice(0, s.tap_truyen || 0).map((t, i) => ({ t, i })).reverse().map(({ t, i }) => <div key={i}><b>Tập {i + 1}. {t.t}</b><p>{t.v}</p><button type="button" className="z" lang="zh" onClick={() => say(t.z)}>🔊 {t.z}</button><small>{t.p}</small><small>{t.n}</small></div>)}
            {(s.tap_truyen || 0) < TRUYEN.length && <div className="khoa">🔒 <b>Tập {(s.tap_truyen || 0) + 1}</b><p>Học xong thêm một bài để mở.</p></div>}
          </div>
        </Hop>
      )}
    </>
  );
}
