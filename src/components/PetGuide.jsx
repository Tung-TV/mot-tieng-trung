// Pet dẫn đường: đi lại ở mép dưới mọi trang, nhắc bài học hôm nay, chúc mừng khi học xong một bài và mở tập truyện mới.
// Chỉ Học viên đã ấp nở pet mới thấy. Tự ẩn khi thi, chơi game, ở nông trại; ở trang bài học chỉ chạy ra khi vừa học xong.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { navigate } from '../router.jsx';
import { lessonState, levelName, stageLevel } from '../services/model.js';
import { say } from '../services/speech.js';
import { Hop } from '../farm/Hop.jsx';
import { Rong } from '../farm/Rong.jsx';
import { beNgang, laNen, useBay } from '../farm/bay.js';
import { beMot, useLuon } from '../farm/luon.js';
import { useKho } from '../farm/kho.js';
import { LINH, huyenThoai, laChim, laPhi } from '../farm/linh.js';
import { Tranh } from '../farm/Tranh.jsx';
import { Nghia } from '../farm/Nghia.jsx';
import { bietNoi, cau, cauMoi, noiCau, taoDem } from '../farm/thoai.js';
import { PETS, coHoa, dangHoa, datHoa } from '../farm/save.js';
import '../styles/farm.css';

const TAT = 'mot_pet_tat', MAT = { mot: '🐞', tho: '🐰', rong: '🐲', phuong: '🪶', kylan: '🦄', gautruc: '🐼', cao: '🦊', huou: '🦌', hac: '🪽' };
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
  const { s, lam } = useKho(store, duoc ? user : null);
  if (!duoc || !s || AN.test(path)) return null;
  return <Di key={user.id} s={s} lam={lam} path={path} stages={content.stages} progress={progress} />;
}

function Di({ s, lam, path, stages, progress }) {
  const { so, bai } = useMemo(() => baiTiep(stages, progress), [stages, progress]);
  const truoc = useRef(so);
  const [noi, setNoi] = useState(''); // '' | nhac | xong | phan (phản ứng khi làm đúng, sai)
  const [phan, setPhan] = useState(''), dem = useRef(null); // phan: dung | sai | khia
  const [truyen, setTruyen] = useState(false);
  const [tat, setTat] = useState(() => { try { return localStorage.getItem(TAT) === '1'; } catch { return false; } }); // người dùng tắt thú cưng trên web
  const [ngu, setNgu] = useState(() => { try { return sessionStorage.getItem('mot_pet_ngu') === '1'; } catch { return false; } });
  const trongBai = /^\/bai-hoc/.test(path);
  const { bang } = s, moi = bang.truyen_moi;
  const bac = s.bac;

  useEffect(() => { if (!window.MOT_THU) return undefined; const f = () => { setNoi(''); setNgu(false); }; addEventListener('mot-lam', f); return () => removeEventListener('mot-lam', f); }, []); // bản thử: nút xem động tác
  // vừa học xong thêm một bài: hỏi máy chủ xem đã mở tập truyện mới chưa
  useEffect(() => { if (so > truoc.current) { lam('mo').catch(() => {}); setNgu(false); setNoi('xong'); if (!tat) noiCau(cauMoi(s.pet, 'xong'), s.bac); } truoc.current = so; }, [so]);
  // phượng, kỳ lân từ bậc 3: làm sai thì cổ vũ hoặc khịa, đúng liền ba câu thì khen; nói xong tự lui
  const biet = bietNoi(s.pet, bac);
  useEffect(() => {
    if (!biet || tat) return undefined; let t; dem.current = dem.current || taoDem();
    const f = (e) => { const k = dem.current(e.detail.dung); if (!k) return; clearTimeout(t); noiCau(cauMoi(s.pet, k), bac); setNgu(false); setPhan(k); setNoi('phan'); t = setTimeout(() => setNoi((v) => (v === 'phan' ? '' : v)), 6500); };
    addEventListener('mot-cham', f); return () => { clearTimeout(t); removeEventListener('mot-cham', f); };
  }, [biet, tat, s.pet, bac]);
  // mỗi lần mở web nhắc bài một lần
  useEffect(() => {
    let da = false; try { da = sessionStorage.getItem('mot_pet_nhac') === '1'; } catch { /* */ }
    if (da || tat || ngu || trongBai || !bai) return undefined;
    const t = setTimeout(() => { setNoi((v) => v || 'nhac'); try { sessionStorage.setItem('mot_pet_nhac', '1'); } catch { /* */ } }, 2500);
    return () => clearTimeout(t);
  }, [trongBai, !bai, tat]); // eslint-disable-line react-hooks/exhaustive-deps
  // rồng thì bay lượn quanh khung màn hình, mỏi thì ngủ trên banner
  const [, veLai] = useState(0), hoaDuoc = coHoa(s), nguoi = dangHoa(s, s.chinh), linh = !!LINH[s.pet], phi = laPhi(s.pet) && !nguoi;
  const [chao, setChao] = useState(false); // bấm vào thú: lần thì chào, lần thì rủ học
  const [tranh, setTranh] = useState(false); // tranh ra mắt lúc vừa hoá hình
  const doiHoa = () => { datHoa(s.chinh, !nguoi); veLai((n) => n + 1); setNoi(''); setTranh(!nguoi); if (!nguoi) noiCau(cauMoi(s.pet, 'hoa')); };
  const khung = useRef(null), than = useRef(null);
  const bay = useBay(khung, than, { co: !tat && s.pet === 'rong' && !(trongBai && noi !== 'xong' && noi !== 'phan' && !truyen), bac, ngu, noi, truyen, ao: s.mac === 'aogam' });
  // mọt bay, thỏ nhảy; cả hai đều nằm ngủ trên banner
  const luon = useLuon(khung, than, { nhay: s.pet === 'tho' || phi, phi, linh, nguoi: nguoi && s.pet, canh: bac > 5 && huyenThoai(s.pet) && !nguoi, co: !tat && s.pet !== 'rong' && !(trongBai && noi !== 'xong' && noi !== 'phan' && !truyen), bac, ngu, noi, truyen });

  // đang nép sau khung thì nền trang hứng mất cú bấm: bấm trúng phần thú còn lộ ra thì vẫn gọi được
  useEffect(() => {
    const bam = (e) => { const t = than.current; if (!t || !khung.current || khung.current.style.zIndex !== '-1' || t.contains(e.target) || e.target.closest('button,a,input,select,textarea,label')) return; const q = t.getBoundingClientRect(); if (e.clientX > q.left && e.clientX < q.right && e.clientY > q.top && e.clientY < q.bottom && laNen(e.clientX, e.clientY)) t.click(); };
    document.addEventListener('click', bam); return () => document.removeEventListener('click', bam);
  }, []);

  if (!s.pet) return null;
  const doiTat = () => { const v = !tat; setTat(v); setNoi(''); try { localStorage.setItem(TAT, v ? '1' : ''); } catch { /* */ } };
  const nut = <button type="button" role="switch" aria-checked={!tat} className={'ptg-tat' + (tat ? ' tat' : '')} aria-label={PETS[s.pet].ten + ' trên web'} title={(tat ? 'Bật ' : 'Tắt ') + PETS[s.pet].ten + ' trên web'} onClick={doiTat}><span className="mat" aria-hidden="true">{MAT[s.pet]}</span><i aria-hidden="true" /></button>;
  if (tat || (trongBai && noi !== 'xong' && noi !== 'phan' && !truyen)) return nut;
  const ten = PETS[s.pet].ten, doi = s.an !== s.nay;
  const datNgu = (v) => { if (v) noiCau(cauMoi(s.pet, 'ngu'), bac); setNgu(v); setNoi(''); try { sessionStorage.setItem('mot_pet_ngu', v ? '1' : ''); } catch { /* */ } };
  const moTruyen = () => {
    if (moi) lam('truyen').catch(() => {});
    setNoi(''); setTruyen(true);
  };
  const vaoHoc = () => { setNoi(''); navigate(`/bai-hoc/${bai.lv}/${bai.n}`); };
  const rieng = noi ? cau(s.pet, noi === 'phan' ? phan : noi === 'xong' ? 'xong' : doi ? 'doi' : chao || !biet ? 'chao' : 'nhac') : null; // phượng, kỳ lân nói câu riêng
  const lop = noi === 'xong' || (noi === 'phan' && phan === 'dung') ? 'vui nhay' : ngu ? 'ngu' : doi && !noi ? 'doi' : 'vui';
  const mot = s.pet !== 'rong', nguRoi = ngu || (mot ? luon : bay) === 'ngu', ao = s.mac === 'aogam';
  const dang = mot ? luon || (ngu ? 'vui' : lop.split(' ')[0]) : (bay === 'di' && bac > 1 ? '' : bay) || lop.split(' ')[0];
  return (
    <>
      {nut}
      <div ref={khung} className={'ptg rg' + (!mot && bay === 'di' && bac > 1 ? ' dangbay' : '')} style={{ width: mot ? beMot(bac, s.pet, nguoi) : beNgang(bac, ao) }}>
        {noi && (
          <div className="ptg-noi" role="status">
            <button type="button" className="nt-x" aria-label="Đóng" onClick={() => setNoi('')}>×</button>
            {noi === 'phan' ? rieng && <><p className="z" lang="zh">{rieng.z}</p><p>{rieng.p}</p><Nghia v={rieng.v} /></> : noi === 'xong' ? <><p className="z" lang="zh">{rieng ? rieng.z : '太棒了！'}</p><p>{rieng ? rieng.p : 'Tài bàng le!'}</p><Nghia v={rieng ? rieng.v : 'Giỏi quá!'} /><p>✅ Xong một bài.{moi > 0 && <> Đã mở khoá <b>tập {s.tap_truyen + 1}: {bang.truyen_ke}</b>.</>}</p></>
              : <><p className="z" lang="zh">{rieng ? rieng.z : doi ? '我饿了。' : '今天学什么？'}</p><p>{rieng ? rieng.p : doi ? 'Wǒ è le.' : 'Jīntiān xué shénme?'}</p><Nghia v={rieng ? rieng.v : doi ? 'Mình đói rồi!' : 'Hôm nay học gì?'} />{bai ? <p>📘 Bài tiếp theo: <b>{bai.cap}, bài {bai.n}: {bai.ten}</b></p> : <p>📘 Đã học hết các bài.</p>}</>}
            {noi === 'nhac' && moi > 0 && <small>Có {moi} tập truyện mới chưa đọc.</small>}
            {noi !== 'phan' && <div className="ptg-nut">
              {noi === 'xong' && moi > 0 ? <button type="button" className="nt-btn" onClick={moTruyen}>📖 Đọc tiếp truyện</button> : bai && <button type="button" className="nt-btn" onClick={vaoHoc}>Vào học</button>}
              {noi === 'xong' ? bai && moi > 0 && <button type="button" className="nt-btn phu" onClick={vaoHoc}>Bài tiếp theo</button> : <button type="button" className="nt-btn phu" onClick={moTruyen}>📖 Truyện</button>}
              {noi !== 'xong' && <button type="button" className="nt-btn phu" onClick={() => { setNoi(''); navigate('/nong-trai'); }}>{doi ? '🍚 Cho ăn' : '🌱 Nông trại'}</button>}
              {noi !== 'xong' && hoaDuoc && <button type="button" className="nt-btn phu" onClick={doiHoa}>{nguoi ? '↩️ Về nguyên hình' : '✨ Hoá hình'}</button>}
              {noi !== 'xong' && <button type="button" className="nt-btn phu" onClick={() => datNgu(true)}>😴 Cho đi ngủ</button>}
              {noi !== 'xong' && <button type="button" className="nt-btn phu" onClick={doiTat}>🙈 Tắt trên web</button>}
            </div>}
          </div>
        )}
        <button type="button" className="ptg-thu" ref={than} aria-label={nguRoi ? 'Gọi ' + ten + ' dậy' : 'Nói chuyện với ' + ten} onClick={() => { if (ngu) datNgu(false); else if (noi) setNoi(''); else { const c = !chao; setChao(c); noiCau(cauMoi(s.pet, doi ? 'doi' : c || !biet ? 'chao' : 'nhac'), bac); setNoi('nhac'); } }}>
          <Rong loai={s.pet} bac={bac} nguoi={nguoi} act={dang} ao={ao} bong={!(mot && (luon === 'vot' || luon === 'ngoi' || (nguoi && luon === 'di') || ((s.pet === 'mot' || laChim(s.pet)) && luon === 'di' && bac > 1)))} className={'rong' + (/nhay/.test(lop) && !bay && !luon ? ' nhay' : '')} />
        </button>
        {moi > 0 && !noi && !ngu && <span className="ptg-cham" aria-hidden="true">{moi}</span>}
      </div>
      {tranh && <Tranh loai={s.pet} onClose={() => setTranh(false)} />}
      {truyen && (
        <Hop title="Cuốn sách mất chữ" onClose={() => setTruyen(false)}>
          <p className="nt-ghi">Học xong mỗi bài là mở thêm một tập, tặng kèm {bang.qua_tap} xu nông trại.</p>
          <div className="tr-ds">
            {bang.truyen.map((t, i) => ({ t, i })).reverse().map(({ t, i }) => <div key={i}><b>Tập {i + 1}. {t.t}</b><p>{t.v}</p><button type="button" className="z" lang="zh" onClick={() => say(t.z)}>🔊 {t.z}</button><small>{t.p}</small><small>{t.n}</small></div>)}
            {s.tap_truyen < bang.truyen_tong && <div className="khoa">🔒 <b>Tập {s.tap_truyen + 1}</b><p>Học xong thêm một bài để mở.</p></div>}
          </div>
        </Hop>
      )}
    </>
  );
}
