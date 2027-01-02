// Nông trại Mọt, chỉ mở cho Học viên. Trang này chỉ hiển thị và gửi việc muốn làm; máy chủ kiểm tra luật, chấm câu hỏi và tính xu.
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Hop, Svg, Xu } from '../farm/Hop.jsx';
import { useApp } from '../context/AppContext.jsx';
import { PETS, VIEC, coHoa, conLai, dangHoa, datHoa, oDat, raVuon } from '../farm/save.js';
import { useKho } from '../farm/kho.js';
import { BO_CUC, cuDong, oHinh, tranh, viTri } from '../farm/scene.js';
import { Troi, useThoiTiet } from '../farm/Troi.jsx';
import { CO_THO } from '../farm/tho.js';
import { useDao } from '../farm/dao.js';
import { LINH, huyenThoai, laPhi } from '../farm/linh.js';
import { Tranh } from '../farm/Tranh.jsx';
import { Nghia } from '../farm/Nghia.jsx';
import { bietNoi, cau as cauRieng, cauMoi, doc, noiCau, taoDem } from '../farm/thoai.js';
import { Rong, anh, beBay, coAo, coHinh, hinhDung } from '../farm/Rong.jsx';
import '../styles/farm.css';

/** Câu hỏi do máy chủ ra và máy chủ chấm. hoi = { loai, i, mon }; onDung(kết quả) khi trả lời đúng và bấm nút */
const demCau = taoDem();
function CauHoi({ pet, lam, hoi, tieuDe, sai, nut, onDung, onClose }) {
  const [q, setQ] = useState(null), [chon, setChon] = useState(null), [kq, setKq] = useState(null), [loi, setLoi] = useState('');
  const lay = () => { setQ(null); setChon(null); setKq(null); setLoi(''); lam('hoi', { ...hoi, ban: 2 }).then((x) => { setQ(x); if (x.nghe) doc(x.nghe, 0.8); }, (e) => setLoi(e.message)); };
  useEffect(lay, []); // eslint-disable-line react-hooks/exhaustive-deps
  const tra = (x) => { setChon(x); setLoi(''); lam('dap', { id: q.id, chon: x }).then((r) => { const t = pet && bietNoi(pet.pet, pet.bac) ? demCau(r.dung) : '', c = t ? cauMoi(pet.pet, t) : null; setKq({ ...r, c }); doc(r.w.h, 0.8, c ? () => noiCau(c, pet.bac) : undefined); }, (e) => { setChon(null); setLoi(e.message); }); };
  const tap = hoi.loai === 'tap', qua = (k) => k.dung || tap; // lúc tập, sai thì qua câu khác luôn
  return (
    <Hop title={tieuDe} onClose={kq && qua(kq) ? () => onDung(kq) : onClose}>
      {!q && !loi && <p className="nt-ghi" role="status">Đang lấy câu hỏi…</p>}
      {q && <>{q.ten && <p className="nt-de-ten">{q.ten}{tap ? ` · câu ${q.so + 1}/${q.tong} · đúng +${q.diem} điểm` : ''}</p>}
        {q.de && <p className={'nt-de' + (q.de.length > 8 ? ' dai' : '')} lang="zh">{q.de}</p>}
        {q.nghe && <button type="button" className="nt-btn nt-nghe" onClick={() => doc(q.nghe, 0.8)}>🔊 Nghe lại</button>}
        <p className={'nt-hoi' + (q.de || q.nghe ? ' nho' : '')}>{q.hoi}</p>
        <div className={'nt-da' + (q.chon.some((x) => x.length > 18) ? ' mot' : '')}>{q.chon.map((x) => (
          <button key={x} type="button" disabled={chon !== null} aria-busy={chon === x && !kq} className={!kq ? '' : x === kq.dap ? 'dung' : x === chon ? 'sai' : ''} onClick={() => tra(x)}>{x}</button>
        ))}</div></>}
      {loi && <div className="nt-kq sai" role="alert"><p>{loi}</p><button type="button" className="nt-btn" onClick={lay}>Thử lại</button></div>}
      {kq && (
        <div className={'nt-kq ' + (kq.dung ? 'dung' : 'sai')} role="status">
          <p><b>{kq.dung ? 'Đúng rồi!' : 'Chưa đúng. ' + sai}</b> {[kq.w.h, kq.w.p, kq.w.v].filter(Boolean).join(' · ')}</p>
          {kq.c && <div className="nt-loi"><b lang="zh">{kq.c.z}</b> <small>{kq.c.p}</small><Nghia v={kq.c.v} /></div>}
          {qua(kq) ? <button type="button" className="nt-btn" onClick={() => onDung(kq)}>{tap ? (kq.xong ? (kq.cong ? '💪 Vào tập' : 'Xong buổi tập') : 'Câu tiếp theo') : nut}</button>
            : <button type="button" className="nt-btn" onClick={lay}>Thử câu khác</button>}
        </div>
      )}
    </Hop>
  );
}

const TAP = [['chay', '🏃', 'Chạy bộ', '跑步', '加油！', 'Jiāyóu!', 'Cố lên!'], ['vo', '🥋', 'Võ thuật', '武术', '看我的！', 'Kàn wǒ de!', 'Xem mình đây!'], ['doc', '📖', 'Đọc sách', '读书', '这本书很好看。', 'Zhè běn shū hěn hǎokàn.', 'Sách hay quá.'], ['hat', '🎤', 'Ca hát', '唱歌', '我喜欢唱歌！', 'Wǒ xǐhuan chànggē!', 'Mình thích hát!']];
const LOI = { ngu: ['晚安！', 'Wǎn’ān!', 'Ngủ ngon nhé!'], vui: ['你好！', 'Nǐ hǎo!', 'Chào bạn!'], nhay: ['真开心！', 'Zhēn kāixīn!', 'Vui quá!'], an: ['真好吃！', 'Zhēn hǎochī!', 'Ngon quá!'], doi: ['我饿了。', 'Wǒ è le.', 'Mình đói rồi.'], ...Object.fromEntries(TAP.map((t) => [t[0], [t[4], t[5], t[6]]])) };

const BAC = ['Sơ sinh', 'Nhỏ', 'Lớn', 'Tinh anh', 'Hào quang', 'Huyền thoại'];
const TEN_BAC = (pet) => (pet === 'rong' ? ['Sơ sinh', 'Rồng non', ...BAC.slice(2)] : BAC);
const CO_BAC = [1, 0.6, 0.66, 0.74, 0.82, 0.9, 0.97]; // độ to ngoài vườn: trứng nhỏ nhất, mỗi bậc một lớn
const CO_LINH = [1, 0.72, 0.85, 0.92, 0.98, 1.04, 1.115], CO_HUYEN = 1.22, CO_NGUOI = 1.5; // thú Hiếm, Quý; phượng và kỳ lân to hơn nữa, hoá hình người to nhất

/** Lời hiện trong bóng nói: phượng, kỳ lân nói câu riêng theo tính cách */
const loiCua = (p, tt) => { const c = cauRieng(p.pet, tt); return c ? [c.z, c.p, c.v] : LOI[tt]; };
/** Nói thành tiếng, mỗi lần một câu khác */
const noiLoi = (p, tt) => { const c = cauMoi(p.pet, tt); if (c) noiCau(c, p.bac); else if (!cauRieng(p.pet, 'chao')) doc(LOI[tt][0]); };
/** Một con đang ở ngoài vườn: tự nhảy, bay, bơi hay làm vườn */
function ConThu({ p, nay, b, act, dung, chinh, onBam, menu }) {
  const khung = useRef(null), lat = useRef(null), bac = p.bac, tho = p.pet === 'tho', linh = !!LINH[p.pet], nguoi = dangHoa(p), no = p.an === nay, boi = p.viec === 'boi';
  const di = useDao(khung, lat, b, p.viec, { id: p.id, bac: linh && bac > 1 ? 6 : bac, rong: !tho, chay: tho, phi: laPhi(p.pet) || nguoi, canh: huyenThoai(p.pet) && bac > 5 && !nguoi, dung: !!act || dung, gap: !!act, menu: !!menu, beBay: beBay(p.pet, nguoi ? 7 : bac) * (nguoi ? CO_NGUOI : huyenThoai(p.pet) ? CO_HUYEN : 1) });
  const yen = no ? 'vui' : 'doi', tt = act || (di === 'boi' ? 'vui' : di) || (p.viec === 'vuon' ? (linh ? 'vun' : 'vui') : yen), loi = loiCua(p, act || yen);
  return (
    <div className={'nt-di ' + p.viec + (di && !act ? ' dangdi' : '') + (menu ? ' mo' : '') + (chinh ? ' chinh' : '')} ref={khung} style={{ width: b.thu[2] + 'cqw' }}>
      {menu}
      {chinh && !menu && <div className="nt-noi" role="status"><b lang="zh">{loi[0]}</b><span>{loi[1]}</span></div>}
      {boi && <i className="nt-song" aria-hidden="true" />}
      <button type="button" className="nt-thu" aria-label={(chinh ? 'Vuốt ve ' : 'Chăm ') + PETS[p.pet].ten} onClick={() => onBam(p, act || yen)}>
        <span className="nt-lat" ref={lat}><Rong loai={p.pet} bac={bac} nguoi={nguoi} act={tt === 'nhay' ? 'vui' : tt} ao={p.mac === 'aogam' && coAo(bac)} className={'rong' + (tt === 'nhay' ? ' nhay' : '')} vua={linh ? CO_LINH[bac] * (nguoi ? CO_NGUOI : huyenThoai(p.pet) ? CO_HUYEN : 1) : CO_BAC[bac] * (tho ? CO_THO : 1)} /></span>
      </button>
      {p.viec === 'vuon' && !linh && !di && !act && <img className="nt-binh" src={tranh('binhtuoi')} alt="" />}
    </div>
  );
}

/** Đàn thú ở ngoài vườn. Bấm vào con nào thì hiện bảng nhỏ cạnh con đó để cho ăn, tập */
function Dan({ s, lam: gui, toast, b }) {
  const { nay, bang } = s, no = s.an === nay, bac = s.bac, ten = PETS[s.pet].ten, tenBac = TEN_BAC(s.pet);
  const daTap = s.tap && s.tap.d === nay ? s.tap.n : 0;
  const [act, setAct] = useState('');
  const [mo, setMo] = useState(''); // '' | menu | an | tap | mã môn đang tập
  const [cau, setCau] = useState(0);
  const hen = useRef(0);
  useEffect(() => () => clearTimeout(hen.current), []);
  const lam = (a, ms) => { setAct(a); clearTimeout(hen.current); hen.current = setTimeout(() => setAct(''), ms); };
  const hong = (e) => toast(e.message, 'err');
  const bamCon = (p, tt) => { if (p.id !== s.chinh) { setAct(''); gui('cham', { id: p.id }).catch(hong); } setMo(mo === 'menu' && p.id === s.chinh ? '' : 'menu'); noiLoi(p, tt); };
  useEffect(() => {
    if (mo !== 'menu') return undefined;
    const dong = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !e.target.closest('.nt-di')) setMo(''); };
    document.addEventListener('pointerdown', dong); document.addEventListener('keydown', dong);
    return () => { document.removeEventListener('pointerdown', dong); document.removeEventListener('keydown', dong); };
  }, [mo]);
  const choAn = (m) => { setMo(''); gui('an', { mon: m.k }).then(() => { if (cauRieng(s.pet, 'an')) noiLoi(s, 'an'); else doc(m.h); lam('an', 5000); }, hong); };
  const moTap = () => (!no ? toast(`${ten} đang đói, cho ăn rồi mới tập được.`) : daTap >= bang.buoi ? toast('Hôm nay tập đủ rồi, mai tập tiếp nhé.') : setMo('tap'));
  const dung = (kq) => {
    if (!kq.xong) return setCau(kq.so);
    const k = mo; setCau(0); setMo(''); noiLoi(s, k); lam(k, 7000);
    toast(kq.len ? `${ten} tiến hoá lên bậc ${tenBac[kq.len - 1]}!` : `Tập xong! Đúng ${kq.dem}/${kq.tong} câu, ${ten} được ${kq.cong} điểm trưởng thành.`);
  };
  const { tu, den } = s;
  return (<>
    {raVuon(s).map((p) => <ConThu key={p.id} p={p} nay={nay} b={b} act={p.id === s.chinh ? act : ''} dung={p.id === s.chinh && !!mo} chinh={p.id === s.chinh} onBam={bamCon} menu={mo === 'menu' && p.id === s.chinh && (
      <div className="nt-menu" role="group" aria-label={'Chăm sóc ' + ten}>
        <b>{ten} · {tenBac[bac - 1]}</b>
        <div className="nt-loi"><b lang="zh">{loiCua(p, act || (no ? 'vui' : 'doi'))[0]}</b><Nghia v={loiCua(p, act || (no ? 'vui' : 'doi'))[2]} /></div>
        <i className="nt-tien" role="img" aria-label={den ? `${s.diem}/${den} điểm trưởng thành` : 'Bậc cao nhất'}><i style={{ width: (den ? Math.min(100, ((s.diem - tu) / (den - tu)) * 100) : 100) + '%' }} /></i>
        <span>
          <button type="button" className="nt-btn" onClick={() => setMo('an')} disabled={no}>{no ? '😋 Đã no' : '🍚 Cho ăn'}</button>
          <button type="button" className="nt-btn xanh" onClick={moTap}>💪 Tập {daTap}/{bang.buoi}</button>
          {coHoa(p) && <button type="button" className="nt-btn" onClick={() => { const v = !dangHoa(p); datHoa(p.id, v); if (v) noiCau(cauMoi(p.pet, 'hoa')); setMo(v ? 'tranh' : ''); }}>{dangHoa(p) ? '↩️ Nguyên hình' : '✨ Hoá hình'}</button>}
        </span>
      </div>)} />)}
      {mo === 'tranh' && <Tranh loai={s.pet} onClose={() => setMo('')} />}
      {mo === 'an' && <Hop title={'Hôm nay cho ' + ten + ' ăn gì?'} onClose={() => setMo('')}>
        <p className="nt-ghi">Mỗi ngày một bữa. Món càng ngon thì buổi tập hôm nay càng nhiều điểm.</p>
        <div className="nt-hat">{bang.mon.map((m) => <button key={m.k} type="button" disabled={s.xu < m.gia} onClick={() => choAn(m)}><img src={tranh(m.k)} alt="" /><span><b lang="zh">{m.h}</b> <em>{m.p}</em><small>{m.v} · điểm tập ×{String(m.he).replace('.', ',')}</small></span><Xu n={m.gia} /></button>)}</div>
      </Hop>}
      {mo === 'tap' && <Hop title="Tập luyện cùng nhau" onClose={() => setMo('')}>
        <p className="nt-ghi">Mỗi buổi {bang.cau_tap} câu ngắn, lấy từ bài bạn đang học trở về trước. Câu nào đúng thì được điểm. Mỗi ngày {bang.buoi} buổi.</p>
        <div className="nt-tap">{TAP.map((t) => <button key={t[0]} type="button" onClick={() => setMo(t[0])}><i aria-hidden="true">{t[1]}</i><b>{t[2]}</b><span lang="zh">{t[3]}</span></button>)}</div>
      </Hop>}
      {LOI[mo] && mo !== 'an' && <CauHoi pet={s} key={mo + cau} lam={gui} hoi={{ loai: 'tap', mon: mo }} tieuDe={TAP.find((t) => t[0] === mo)[2]} sai="" onDung={dung} onClose={() => setMo('')} />}
  </>);
}

const hinhTrung = (t) => tranh((t.k === 'rong' ? 'trungrong' : 'trung') + Math.min(t.am, 2));
const SAO = [[6, 30, 0], [88, 22, 0.5], [18, 8, 1.1], [74, 4, 1.7], [-2, 62, 0.8], [98, 58, 1.4], [48, -6, 2.1], [30, 46, 1.9], [66, 38, 0.3]]; // chỗ nhấp nháy quanh trứng rồng: %, %, giây lệch
const Sao = () => SAO.map(([x, y, d]) => <i key={d} aria-hidden="true" style={{ left: x + '%', top: y + '%', animationDelay: -d + 's' }} />);
/** Khoảnh khắc trứng rồng nở */
function RongNo({ onClose }) {
  useEffect(() => { doc('小龙，你好'); const k = (e) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="nt-no" role="dialog" aria-modal="true" aria-label="Rồng con chào đời">
      <span className="nt-otrung rong s2"><img className="nt-trung" src={anh(coHinh('b1')).src} alt="Rồng con" /><Sao /></span>
      <h3><span lang="zh">小龙</span> Rồng con chào đời!</h3><p>Chú rồng Mọt tặng riêng cho bạn đã nở rồi.</p>
      <button type="button" className="nt-btn" autoFocus onClick={onClose}>Đón rồng về vườn</button>
    </div>
  );
}
/** Ấp trứng: mỗi ngày một câu đúng, đủ số ngày thì nở. Trứng rồng do Mọt tặng, có ánh lấp lánh */
function Trung({ t, am_du, onAp, chon, gon }) {
  const am = Math.min(t.am, 2), rong = t.k === 'rong';
  return (
    <div className="nt-pet">
      {!gon && <div className="nt-noi" role="status"><b>{(rong ? ['Mọt tặng bạn trứng rồng!', 'Vảy rồng sáng lên rồi!', 'Rồng sắp nở rồi!'] : ['Trứng đang lạnh', 'Có tiếng động!', 'Sắp nở rồi!'])[am]}</b><span>{t.ap ? `Hôm nay ấp rồi, mai ấp tiếp nhé. Đã ấm ${t.am}/${am_du}` : `Đã ấm ${t.am}/${am_du}. Mỗi ngày ấp một lần`}</span></div>}
      <span className={'nt-otrung' + (rong ? ' rong s' + am : '')}>
        <img className={'nt-trung a' + am} src={hinhTrung(t)} alt={rong ? 'Trứng rồng' : 'Trứng'} />
        {rong && <Sao />}
      </span>
      {gon ? <span className="nt-am" role="status">🌙 Đã ấm {t.am}/{am_du}</span> : <button type="button" className="nt-btn" disabled={t.ap} onClick={onAp}>{t.ap ? '🌙 Mai ấp tiếp' : chon ? '🥚 Chọn trứng để ấp' : '🔥 Ấp trứng'}</button>}
    </div>
  );
}

/** Chỗ quản lý: tất cả thú cưng đang có, giao việc và chọn con để chăm */
/** Kho trứng: mỗi lúc ấp một quả, những quả khác nằm chờ */
function KhoTrung({ s, onAp }) {
  const dang = s.trung.find((t) => t.dang), ds = s.trung.flatMap((t) => (t.dang ? [{ ...t, so: 1 }, ...(t.so > 1 ? [{ ...t, dang: false, am: 0, so: t.so - 1 }] : [])] : [t]));
  return (<>
    <h4 className="lc-hang">Kho trứng<small>mỗi lần ấp một quả, đủ {s.bang.am_du} ngày thì nở</small></h4>
    <div className="ql">{ds.map((t) => (
      <div key={t.k + t.dang} className="ql-trung">
        <img src={hinhTrung(t)} alt="" />
        <span><b>{t.k === 'rong' ? 'Trứng rồng được tặng' : 'Trứng thường'}{t.so > 1 && ` × ${t.so}`}</b><small>{t.dang ? `Đang ấp, đã ấm ${t.am}/${s.bang.am_du} ngày` : dang ? 'Chờ quả đang ấp nở' : 'Chưa ấp'}</small></span>
        {(t.dang || !dang) && <button type="button" className="nt-btn phu" disabled={t.ap} onClick={() => onAp(t.k)}>{t.ap ? 'Mai ấp' : t.dang ? 'Ấp tiếp' : 'Ấp quả này'}</button>}
      </div>))}</div>
  </>);
}

function QuanLy({ s, lam, toast, onClose, onAp }) {
  const TOI_DA = s.bang.toi_da, hong = (e) => toast(e.message, 'err');
  const ra = raVuon(s).length;
  const giao = (p, v) => {
    if (p.viec === v) return;
    if (v && !p.viec && ra >= TOI_DA) return toast(`Vườn đủ ${TOI_DA} con rồi, cho một con nghỉ trước nhé.`);
    if (!v && ra < 2) return toast('Để lại ít nhất một con trong vườn nhé.');
    lam('viec', { id: p.id, viec: v }).catch(hong);
  };
  return (
    <Hop title="Thú cưng của bạn" onClose={onClose}>
      {s.pet && <p className="nt-ghi" style={{ margin: '0 0 10px' }}>Đang ở vườn {ra}/{TOI_DA} con. Mỗi con một việc, những con còn lại nghỉ trong nhà.</p>}
      <div className="ql">{s.thu.map((p) => {
        const { bac, tu, den } = p, ten = PETS[p.pet].ten, chinh = p.id === s.chinh;
        return (
          <div key={p.id} className={'ql-con' + (chinh ? ' chinh' : '')}>
            <span className="ql-hinh"><img src={hinhDung(p)} alt="" /></span>
            <span className="ql-ten"><b>{ten}</b> <em lang="zh">{PETS[p.pet].h}</em><small>Bậc {bac}: {TEN_BAC(p.pet)[bac - 1]} · {den ? `${p.diem}/${den} điểm` : 'bậc cao nhất'} · {p.an === s.nay ? 'đã no' : 'đang đói'}</small><i className="nt-tien"><i style={{ width: (den ? Math.min(100, ((p.diem - tu) / (den - tu)) * 100) : 100) + '%' }} /></i></span>
            {chinh ? <span className="ql-dang">Đang chăm</span> : p.viec && <button type="button" className="nt-btn phu" onClick={() => { lam('cham', { id: p.id }).catch(hong); onClose(); }}>Chăm</button>}
            <span className="ql-viec" role="group" aria-label={'Việc của ' + ten}>{Object.entries(VIEC).map(([v, [i, t]]) => <button key={v} type="button" aria-pressed={p.viec === v} onClick={() => giao(p, v)}><i aria-hidden="true">{i}</i>{t}</button>)}</span>
          </div>
        );
      })}
      </div>
      {s.trung.length > 0 && <KhoTrung s={s} onAp={onAp} />}
    </Hop>
  );
}

const tong = (o) => Object.values(o).reduce((a, b) => a + b, 0), soTui = (s) => tong(s.chu) + tong(s.hat);
/** Túi đồ: mảnh chữ nhặt được và hạt giống lai được */
function Tui({ s, onGhep, onClose }) {
  const manh = Object.keys(s.chu), hat = s.bang.lai.filter((c) => s.hat[c.k] > 0);
  return (
    <Hop title="Túi đồ" onClose={onClose}>
      <h4 className="lc-hang">Mảnh chữ</h4>
      {manh.length ? <><div className="lc-khay tui">{manh.map((z) => <span key={z}><b lang="zh">{z}</b><small>có {s.chu[z]}</small></span>)}</div><button type="button" className="nt-btn lc-lai" onClick={onGhep}>🌱 Đem đi ghép</button></> : <p className="nt-ghi">Chưa có mảnh nào.</p>}
      <h4 className="lc-hang">Hạt giống lai được</h4>
      {hat.length ? <div className="lc-khay tui">{hat.map((c) => <span key={c.k}><img src={tranh(c.k + 3)} alt="" /><small>{c.v} · {s.hat[c.k]}</small></span>)}</div> : <p className="nt-ghi">Chưa có hạt nào.</p>}
      <h4 className="lc-hang">Nhặt mảnh chữ ở đâu?</h4>
      <ul className="lc-nguon">{s.bang.hang.map((g) => <li key={g.ten}>Hái {g.tu}: rơi mảnh hạng {g.ten}, tỉ lệ {Math.round(g.roi * 100)}%</li>)}</ul>
    </Hop>
  );
}

/** Lai cây: bỏ bộ thủ (mua) và mảnh chữ (nhặt khi hái) vào ô tuỳ ý. Bấm Ghép là trừ xu, đúng hay sai cũng trừ. Mảnh chữ chỉ mất khi ra tên cây */
function LaiCay({ s, lam: gui, onClose }) {
  const { bang } = s, laBo = (z) => bang.bo.includes(z);
  const [o, setO] = useState(['', '', '', '']), [kq, setKq] = useState(null); // kq = kết quả ghép, thêm .lai = quay | trung | truot
  const co = (z) => s.chu[z] || 0, quay = kq?.lai === 'quay', can = {}; o.forEach((z) => { if (z) can[z] = (can[z] || 0) + 1; });
  const xong = kq?.lai === 'trung' || kq?.lai === 'truot';
  const tien = o.some(Boolean) ? bang.cong + bang.gia_bo * o.filter(laBo).length : 0, conLaiZ = (z) => (laBo(z) ? 1 : co(z) - (xong ? 0 : can[z] || 0));
  const dat = (z) => { if (quay || conLaiZ(z) < 1) return; setKq(null); setO((a) => { const i = a.indexOf(''); return i < 0 ? a : a.map((q, j) => (j === i ? z : q)); }); };
  const bo = (i) => { if (quay) return; setKq(null); setO((a) => a.map((q, j) => (j === i ? '' : q))); };
  const lam = async () => {
    if (quay) return;
    setKq({ lai: 'quay', chu: [] }); const luc = Date.now();
    try {
      const r = await gui('ghep', { o }), thay = ['cay', 'chu'].includes(r.loai);
      if (thay) { doc(r.cay ? r.cay.h : r.chu.map((c) => c[0]).join('，')); await new Promise((x) => setTimeout(x, Math.max(0, 1300 - (Date.now() - luc)))); }
      setKq({ ...r, lai: r.cay ? (r.trung ? 'trung' : 'truot') : '' });
    } catch (e) { setKq({ loai: 'hong', chu: [], loi: e.message }); }
  };
  const O = (i) => <button key={i} type="button" lang="zh" className={o[i] ? 'co' : ''} aria-label={o[i] ? 'Bỏ chữ ' + o[i] : 'Ô trống'} onClick={() => bo(i)}>{o[i] || '+'}</button>;
  const ten = kq && (kq.cay ? [[kq.cay.h, kq.cay.p, kq.cay.v]] : kq.chu);
  const loi = !kq ? 'Bấm chữ bên dưới để bỏ vào ô, rồi bấm Ghép.' : kq.lai === 'quay' ? 'Đang ghép…' : kq.lai === 'trung' ? `Trúng rồi! Bạn được một hạt ${kq.cay.v}. Bấm ô đất trống để gieo.` : kq.lai === 'truot' ? `Ra cây ${kq.cay.v}, nhưng chưa trúng hạt. Mất ${kq.mat} xu và mảnh chữ.` : { chu: `Có chữ này, nhưng không phải tên cây. Mất ${kq.mat} xu.`, thieu: 'Mỗi chữ cần đủ hai phần.', khong: `Không ghép ra chữ nào. Mất ${kq.mat} xu.`, het: 'Bạn hết mảnh chữ này rồi, hái cây để nhặt thêm nhé.', ngheo: `Cần ${tien} xu, bạn có ${s.xu} xu.`, hong: kq.loi }[kq.loai];
  const gian = (ds) => <div className="lc-khay">{ds.map((z) => <button key={z} type="button" onClick={() => dat(z)} disabled={quay || !o.includes('') || conLaiZ(z) < 1}><b lang="zh">{z}</b><small>{laBo(z) ? bang.gia_bo + ' xu' : 'còn ' + Math.max(0, conLaiZ(z))}</small></button>)}</div>;
  return (
    <Hop title="Lai cây từ chữ" onClose={onClose}>
      <div className={'lc-ban ' + (kq?.lai || '')}>
        <div className="lc-o"><span>{O(0)}{O(1)}</span><span>{O(2)}{O(3)}</span></div>
        <div className="lc-ra">{ten?.length > 0 ? <>{kq.cay && <img src={tranh(kq.cay.k + 3)} alt="" />}<div>{ten.map((c, i) => <p key={i}><b lang="zh">{c[0]}</b> <em>{c[1]}</em> {c[2]}</p>)}</div></> : <p className="nt-ghi">Hai ô đầu là một chữ. Tên cây có hai chữ thì dùng thêm hai ô sau.</p>}</div>
        <p className="nt-ghi lc-loi" role="status">{loi}</p>
        <button type="button" className="nt-btn lc-lai" disabled={!o.some(Boolean) || quay} onClick={lam}>{xong ? 'Ghép lại' : 'Ghép'}{o.some(Boolean) && ` · ${tien} xu`}</button>
        <p className="nt-ghi">Bạn có {s.xu} xu. Ghép sai vẫn mất xu. Ra tên cây thì trúng hạt giống {Math.round(bang.ti_le * 100)}%.</p>
      </div>
      <h4 className="lc-hang">Bộ thủ</h4>{gian(bang.bo)}
      <h4 className="lc-hang">🎒 Mảnh chữ trong túi</h4>{Object.keys(s.chu).length ? gian(Object.keys(s.chu)) : <p className="nt-ghi">Túi chưa có mảnh nào. Hái cây để nhặt mảnh chữ nhé.</p>}
      {s.biet?.length > 0 && <><h4 className="lc-hang">Đã ghép ra</h4><ul className="lc-biet">{s.biet.map((t) => <li key={t}>{t}</li>)}</ul></>}
    </Hop>
  );
}

export default function Farm() {
  const { user, store } = useApp(), { s, loi, lam } = useKho(store, user);
  if (!s) return <section className="sk soon">{loi ? <><div className="soon-e">🌧️</div><h2>Chưa mở được nông trại</h2><p>{loi}</p><div className="soon-a"><button className="btn-p" type="button" onClick={() => lam('mo').catch(() => {})}>Thử lại</button></div></> : <p>Đang mở nông trại của bạn…</p>}</section>;
  return <SanVuon key={user.id} s={s} loi={loi} lam={lam} />;
}

const HEP = '(max-width:700px)';
const OVe = memo(({ uot, k, buoc }) => <Svg viewBox="-100 -96 200 172" html={oHinh(uot, k, buoc)} />);

function SanVuon({ s, loi, lam }) {
  const { toast } = useApp(), { bang } = s;
  const [, nhip] = useState(0);
  const [gieo, setGieo] = useState(null); // ô đang chọn hạt
  const [trong, setTrong] = useState(null); // { i, c }: đang trả lời để gieo hạt c
  const [tuoi, setTuoi] = useState(null); // ô đang trả lời để tưới
  const [suuTap, setSuuTap] = useState(false);
  const [cho, setCho] = useState(false);
  const [lai, setLai] = useState(false), [tui, setTui] = useState(false);
  const [quanLy, setQuanLy] = useState(false), [rongNo, setRongNo] = useState(false), [ap, setAp] = useState(''); // ap = trứng đang trả lời để ấp
  const [troi] = useThoiTiet();
  const [bay, setBay] = useState({}); // chữ bay lên khi tưới, hái: ô → { t, id }
  const [doc_, setDoc] = useState(() => matchMedia(HEP).matches);
  useEffect(() => { const m = matchMedia(HEP), on = () => setDoc(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, []);
  const dangAp = s.trung.find((t) => t.dang), trung = dangAp || (s.pet ? null : s.trung[0]), chonTrung = !dangAp && s.trung.length > 1; // quả đang ấp nằm ở vườn tới khi nở, những quả khác ở trong kho
  const khoTrung = s.trung.reduce((n, t) => n + t.so, 0) - (trung ? 1 : 0);
  const b = doc_ ? BO_CUC.doc : BO_CUC.ngang, dong = useMemo(() => cuDong(b), [b]);
  const choThu = { left: (b.thu[0] / b.w) * 100 + '%', bottom: 100 - (b.thu[1] / b.h) * 100 + '%', '--w': b.thu[2] + 'cqw' };
  useEffect(() => { const t = setInterval(() => nhip((x) => x + 1), 15000); return () => clearInterval(t); }, []);
  useEffect(() => { const t = setTimeout(() => lam('mo').catch(() => {}), Math.max(1000, s.mai - (Date.now() - s.luc) + 2000)); return () => clearTimeout(t); }, [s.luc]); // qua ngày mới thì hỏi lại máy chủ
  const hong = (e) => toast(e.message, 'err'), noi = (i, t) => setBay((x) => ({ ...x, [i]: { t, id: Date.now() } }));

  const chonHat = (c) => { const i = gieo; setGieo(null); setTrong({ i, c }); };
  const daTuoi = (kq) => { setTuoi(null); noi(kq.i, '💧💧💧'); };
  const daHai = ({ ds }) => {
    ds.forEach((x) => noi(x.i, '+' + x.xu + ' xu')); if (ds.length === 1) doc(ds[0].h);
    const m = ds.map((x) => x.manh).filter(Boolean); if (m.length) toast(`Nhặt được mảnh chữ ${m.join(', ')}, đã cất vào túi.`); else if (ds.length > 1) toast(`Đã hái ${ds.length} ô.`);
  };
  const dat = s.o.map((p) => oDat(p, s.luc));
  const haiHet = () => (dat.some((o) => o.tt === 'chin') ? lam('haihet').then(daHai, hong) : toast('Chưa có cây nào chín.'));
  const NUT = [['gio', 'Hái hết', haiHet], ['sach', 'Bộ sưu tập', () => setSuuTap(true)], ['sap', 'Cửa hàng', () => setCho(true)], ['mam', 'Lai cây', () => setLai(true)], ['trung0', 'Thú cưng', () => setQuanLy(true)], ['ban', 'Bạn bè', () => toast('Thăm vườn bạn bè sắp mở.')]];
  const bam = (i, o) => (o.tt === 'trong' ? setGieo(i) : o.tt === 'khat' ? setTuoi(i) : o.tt === 'chin' ? lam('hai', { i }).then(daHai, hong) : toast(`${o.c.h} (${o.c.v}) đang lớn, còn ${conLai(o.con)}.`));

  return (
    <section className="nt" aria-label="Nông trại Mọt">
      <div className={'nt-san tt-' + troi + (doc_ ? ' khdoc' : ' ngang')} style={{ aspectRatio: `${b.w}/${b.h}` }}>
        <img className="nt-canh" src={tranh(b.nen)} alt="" />
        <Svg className="nt-canh" viewBox={`0 0 ${b.w} ${b.h}`} html={dong} />
        <Troi b={b} tt={troi} />
        <h2 className="nt-tua">Nông trại Mọt</h2>
        <span className="nt-vi" aria-label={s.xu + ' xu nông trại'}><Xu n={s.xu} /></span>
        <button type="button" className="nt-tui" aria-label="Mở túi đồ" onClick={() => setTui(true)}>🎒 {soTui(s)}</button>
        {s.o.map((p, i) => {
          const o = dat[i], [x, y, z] = viTri(b, i);
          const nhan = { trong: 'Gieo hạt', khat: 'Tưới', chin: 'Hái', lon: o.con ? conLai(o.con) : '' }[o.tt];
          const cho = { left: (x / b.w) * 100 + '%', top: (y / b.h) * 100 + '%', width: (b.o / b.w) * 100 + '%' };
          return (
            <div key={i} className="nt-bo">
              <button type="button" className="nt-o" style={cho} onClick={() => bam(i, o)} aria-label={`Ô ${i + 1}: ${o.c ? o.c.h + ' ' + o.c.v + ', ' : ''}${nhan}`} />
              <div className={'nt-tile ' + o.tt} style={{ ...cho, zIndex: z + 1 }} aria-hidden="true">
                <OVe uot={o.tt === 'lon' || o.tt === 'chin'} k={o.c ? p.k : ''} buoc={o.buoc} />
                {bay[i] && <b className="nt-bay" key={bay[i].id}>{bay[i].t}</b>}
              </div>
              <span className={'nt-nhan ' + o.tt} style={{ left: cho.left, top: ((y + b.o * 0.27) / b.h) * 100 + '%' }} aria-hidden="true">{{ trong: '🌱', khat: '💧', chin: '🧺', lon: '⏳' }[o.tt]}</span>
            </div>
          );
        })}
        {s.pet && <Dan s={s} lam={lam} toast={toast} b={b} />}
        {trung && <div className="nt-cho nt-bang" style={choThu}><Trung key={trung.k} t={trung} am_du={bang.am_du} chon={chonTrung} gon={!!s.pet && trung.ap} onAp={() => (chonTrung ? setQuanLy(true) : setAp(trung.k))} /></div>}
      </div>
      <nav className={'nt-nut' + (doc_ ? ' duoi' : '')} aria-label="Chức năng nông trại">{NUT.map(([k, t, f]) => <button key={k} type="button" onClick={f}><img src={tranh(k)} alt="" /><span>{t}</span>{k === 'trung0' && khoTrung > 0 && <i className="nt-so" aria-label={`${khoTrung} trứng trong kho`}>{khoTrung}</i>}</button>)}</nav>
      <p className="nt-ghi">Gieo hạt, trả lời đúng để tưới, rồi hái bán lấy xu nông trại.{s.pet && ' Bấm vào thú cưng để cho ăn hoặc tập.'}</p>
      <p className="nt-ghi" role="status">{loi || 'Nông trại được lưu theo tài khoản, đổi máy vẫn còn.'}</p>
      {tui && <Tui s={s} onGhep={() => { setTui(false); setLai(true); }} onClose={() => setTui(false)} />}
      {lai && <LaiCay s={s} lam={lam} onClose={() => setLai(false)} />}
      {ap && <CauHoi pet={s} key={'ap' + ap} lam={lam} hoi={{ loai: 'trung', trung: ap }} tieuDe={ap === 'rong' ? 'Ấp trứng rồng' : 'Ấp trứng'} sai="Trứng chưa ấm thêm." nut="🔥 Sưởi ấm trứng" onClose={() => setAp('')}
        onDung={(kq) => { setAp(''); if (kq.no === 'rong') setRongNo(true); else if (kq.no) toast(`Trứng nở rồi! Chào ${PETS[kq.no].ten}.`); }} />}
      {rongNo && <RongNo onClose={() => setRongNo(false)} />}
      {quanLy && <QuanLy s={s} lam={lam} toast={toast} onClose={() => setQuanLy(false)} onAp={(k) => { setQuanLy(false); setAp(k); }} />}
      {gieo !== null && (
        <Hop title="Chọn hạt giống" onClose={() => setGieo(null)}>
          <div className="nt-hat">{bang.lai.filter((c) => s.hat[c.k] > 0).map((c) => (
            <button key={c.k} type="button" onClick={() => chonHat(c)}>
              <img src={tranh(c.k + 3)} alt="" />
              <span><b lang="zh">{c.h}</b> <em>{c.p}</em><small>{c.v} · hái được {c.lua} lần, mỗi lần chờ {c.gio / 24} ngày · bán {c.ban} xu</small></span>
              <strong>Có {s.hat[c.k]}</strong>
            </button>
          ))}{bang.mua.map((c) => (
            <button key={c.k} type="button" disabled={s.xu < c.gia} onClick={() => chonHat(c)}>
              <img src={tranh(c.k + 3)} alt="" />
              <span><b lang="zh">{c.h}</b> <em>{c.p}</em><small>{c.v} · tưới {c.tuoi} lần · bán {c.ban} xu</small></span>
              {c.gia ? <Xu n={c.gia} /> : <strong>Mọt tặng</strong>}
            </button>
          ))}</div>
        </Hop>
      )}
      {cho && (
        <Hop title="Cửa hàng quần áo" onClose={() => setCho(false)}>
          <p className="nt-ghi">Áo mặc cho {s.pet ? PETS[s.pet].ten : 'thú cưng'} bạn đang chăm, mua một lần là rồng và mọt nào cũng mặc được. Thỏ{LINH[s.pet] && ' và ' + PETS[s.pet].ten.toLowerCase()} chưa có áo.</p>
          <div className="nt-hat"><button type="button" disabled={!s.do.aogam && s.xu < bang.ao.aogam || !s.pet} onClick={() => lam('mac', { k: 'aogam' }).catch(hong)}>
            <img src={tranh('aogam')} alt="" /><span><b lang="zh">马甲</b> <em>mǎjiǎ</em><small>áo gi lê gấm đỏ{s.do.aogam ? (s.mac ? ' · đang mặc' : ' · đã có') : ''}</small></span>{s.do.aogam ? <strong>{s.mac ? 'Cởi ra' : 'Mặc vào'}</strong> : <Xu n={bang.ao.aogam} />}
          </button></div>
        </Hop>
      )}
      {suuTap && (
        <Hop title="Bộ sưu tập cây" onClose={() => setSuuTap(false)}>
          <div className="nt-suu">{[...bang.mua.map((c) => ({ ...c, mua: 1 })), ...bang.lai].map((c) => { const n = s.chin[c.k] || 0; return (
            <button key={c.k} type="button" className={n ? '' : 'chua'} disabled={!n} onClick={() => doc(c.h)}>
              <img src={tranh(c.k + 3)} alt="" /><b lang="zh">{n ? c.h : '？'}</b><em>{n ? c.p : 'chưa hái'}</em><small>{n ? `${c.v} · đã hái ${n}` : c.mua ? 'Trồng để mở' : 'Lai để mở'}</small>
            </button>); })}</div>
        </Hop>
      )}
      {trong && <CauHoi pet={s} lam={lam} hoi={{ loai: 'gieo', i: trong.i, k: trong.c.k }} tieuDe={'Trồng ' + trong.c.v} sai="Hạt chưa nảy mầm." nut="🌱 Gieo hạt" onDung={() => { const i = trong.i; setTrong(null); noi(i, '🌱'); }} onClose={() => setTrong(null)} />}
      {tuoi !== null && s.o[tuoi] && <CauHoi pet={s} lam={lam} hoi={{ loai: 'tuoi', i: tuoi }} tieuDe={'Tưới ' + s.o[tuoi].v} sai="Cây vẫn khát." nut="💧 Tưới cây" onDung={daTuoi} onClose={() => setTuoi(null)} />}
    </section>
  );
}
