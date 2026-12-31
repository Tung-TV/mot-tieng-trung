// Nông trại Mọt: ai cũng chơi được. Thú cưng chỉ mở cho Học viên.
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Hop, Svg, Xu } from '../farm/Hop.jsx';
import { useApp } from '../context/AppContext.jsx';
import { say } from '../services/speech.js';
import { CROPS, cauHoi } from '../farm/crops.js';
import { AM_DU, BUOI_NGAY, CAU_TAP, NGUONG, PETS, bacCua, noTrung, TOI_DA, VIEC, chamCon, conLai, doc, ghi, giaoViec, haiO, gioNay, ngay, oDat, raVuon, themCon } from '../farm/save.js';
import { BO_CUC, cuDong, oHinh, tranh, viTri } from '../farm/scene.js';
import { Troi, useThoiTiet } from '../farm/Troi.jsx';
import { BO, CAY_LAI, GIA_BO, HANG, MANH, TI_LE, ghep, giaGhep } from '../farm/lai.js';
import { useDao } from '../farm/dao.js';
import { BAC, MON, hinhPet, khungPet } from '../farm/petArt.js';
import { Rong, anh, coAo, coHinh } from '../farm/Rong.jsx';
import { useTrangThaiMay } from '../farm/may.js';
import '../styles/farm.css';
import '../styles/pet.css';

function CauHoi({ c, tieuDe, sai, nut, onDung, onClose }) {
  const [q, setQ] = useState(() => cauHoi(c));
  const [chon, setChon] = useState(null);
  const dung = chon === q.dung;
  return (
    <Hop title={tieuDe} onClose={onClose}>
      <p className="nt-hoi">{q.hoi}</p>
      <div className="nt-da">{q.chon.map((x) => (
        <button key={x} type="button" disabled={chon !== null} className={chon === null ? '' : x === q.dung ? 'dung' : x === chon ? 'sai' : ''} onClick={() => { setChon(x); say(q.w.h); }}>{x}</button>
      ))}</div>
      {chon !== null && (
        <div className={'nt-kq ' + (dung ? 'dung' : 'sai')} role="status">
          <p><b>{dung ? 'Đúng rồi!' : 'Chưa đúng. ' + sai}</b> {q.w.h} · {q.w.p} · {q.w.v}</p>
          {dung ? <button type="button" className="nt-btn" onClick={onDung}>{nut}</button>
            : <button type="button" className="nt-btn" onClick={() => { setQ(cauHoi(c)); setChon(null); }}>Thử câu khác</button>}
        </div>
      )}
    </Hop>
  );
}

const TAP = [['chay', '🏃', 'Chạy bộ', '跑步', '加油！', 'Jiāyóu! Cố lên!'], ['vo', '🥋', 'Võ thuật', '武术', '看我的！', 'Kàn wǒ de! Xem mình đây!'], ['doc', '📖', 'Đọc sách', '读书', '这本书很好看。', 'Zhè běn shū hěn hǎokàn. Sách hay quá.'], ['hat', '🎤', 'Ca hát', '唱歌', '我喜欢唱歌！', 'Wǒ xǐhuan chànggē! Mình thích hát!']];
const LOI = { ngu: ['晚安！', 'Wǎn’ān! Ngủ ngon nhé!'], vui: ['你好！', 'Nǐ hǎo! Chào bạn!'], nhay: ['真开心！', 'Zhēn kāixīn! Vui quá!'], an: ['真好吃！', 'Zhēn hǎochī! Ngon quá!'], doi: ['我饿了。', 'Wǒ è le. Mình đói rồi.'], ...Object.fromEntries(TAP.map((t) => [t[0], [t[4], t[5]]])) };

const TEN_BAC = (pet) => (pet === 'rong' ? ['Sơ sinh', 'Rồng non', ...BAC.slice(2)] : BAC);
const GIA_AO = 80;
const CO_BAC = [1, 0.6, 0.66, 0.74, 0.82, 0.9, 0.97]; // độ to ngoài vườn: trứng nhỏ nhất, mỗi bậc một lớn

/** Một con đang ở ngoài vườn: tự nhảy, bay, bơi hay làm vườn */
function ConThu({ p, now, b, act, dung, chinh, onBam, menu }) {
  const khung = useRef(null), lat = useRef(null), bac = bacCua(p.diem), rong = p.pet !== 'tho', no = p.an === ngay(now), boi = p.viec === 'boi';
  const di = useDao(khung, lat, b, p.viec, { id: p.id, bac, rong, dung: !!act || dung, gap: !!act, menu: !!menu }), html = useMemo(() => (rong ? '' : hinhPet(p.pet, bac, p.mon)), [rong, p.pet, bac, p.mon]);
  const yen = no ? 'vui' : 'doi', tt = act || (di === 'boi' ? 'vui' : di) || (p.viec === 'vuon' ? 'vui' : yen), loi = LOI[act || yen];
  return (
    <div className={'nt-di ' + p.viec + (di && !act ? ' dangdi' : '') + (menu ? ' mo' : '') + (chinh ? ' chinh' : '')} ref={khung} style={{ width: b.thu[2] + 'cqw' }}>
      {menu}
      {chinh && !menu && <div className="nt-noi" role="status"><b lang="zh">{loi[0]}</b><span>{loi[1]}</span></div>}
      {boi && <i className="nt-song" aria-hidden="true" />}
      <button type="button" className="nt-thu" aria-label={(chinh ? 'Vuốt ve ' : 'Chăm ') + PETS[p.pet].ten} onClick={() => onBam(p, loi)}>
        <span className="nt-lat" ref={lat}>{rong ? <Rong loai={p.pet} bac={bac} act={tt === 'nhay' ? 'vui' : tt} ao={p.mac === 'aogam' && coAo(bac)} className={'rong' + (tt === 'nhay' ? ' nhay' : '')} vua={CO_BAC[bac]} />
          : <Svg viewBox={khungPet(p.pet, bac)} className={'pet b' + bac + ' ' + (tt === 'nhay' ? 'vui nhay' : tt === 'tung' ? 'di' : tt)} html={html} />}</span>
      </button>
      {p.viec === 'vuon' && !di && !act && <img className="nt-binh" src={tranh('binhtuoi')} alt="" />}
    </div>
  );
}

/** Đàn thú ở ngoài vườn. Bấm vào con nào thì hiện bảng nhỏ cạnh con đó để cho ăn, tập */
function Dan({ s, now, sua, toast, b, thuDT }) {
  const nay = ngay(now), no = s.an === nay, bac = bacCua(s.diem), ten = PETS[s.pet].ten, tenBac = TEN_BAC(s.pet);
  const daTap = s.tap && s.tap.d === nay ? s.tap.n : 0;
  const [act, setAct] = useState('');
  const [mo, setMo] = useState(''); // '' | menu | an | tap | mã môn đang tập
  const [cau, setCau] = useState(0);
  const hen = useRef(0);
  useEffect(() => () => clearTimeout(hen.current), []);
  const lam = (a, ms) => { setAct(a); clearTimeout(hen.current); hen.current = setTimeout(() => setAct(''), ms); };
  const bamCon = (p, loi) => { if (p.id !== s.chinh) { setAct(''); sua((x) => chamCon(x, p.id)); } setMo(mo === 'menu' && p.id === s.chinh ? '' : 'menu'); say(loi[0]); };
  useEffect(() => { if (thuDT) lam(thuDT.a, 9000); }, [thuDT]); // nút xem thử động tác, chỉ có ở bản thử
  useEffect(() => {
    if (mo !== 'menu') return undefined;
    const dong = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !e.target.closest('.nt-di')) setMo(''); };
    document.addEventListener('pointerdown', dong); document.addEventListener('keydown', dong);
    return () => { document.removeEventListener('pointerdown', dong); document.removeEventListener('keydown', dong); };
  }, [mo]);
  const choAn = (m) => { setMo(''); sua((x) => (x.an === nay || x.xu < m.gia ? x : { ...x, xu: x.xu - m.gia, an: nay, mon: m.k })); lam('an', 5000); say(m.h); };
  const moTap = () => (!no ? toast(`${ten} đang đói, cho ăn rồi mới tập được.`) : daTap >= BUOI_NGAY ? toast('Hôm nay tập đủ rồi, mai tập tiếp nhé.') : (setCau(0), setMo('tap')));
  const dung = () => {
    if (cau + 1 < CAU_TAP) return setCau(cau + 1);
    const mon = MON.find((m) => m.k === s.mon) || MON[0], cong = Math.round(10 * mon.he), k = mo;
    setMo(''); lam(k, 7000); say(LOI[k][0]);
    sua((x) => ({ ...x, diem: x.diem + cong, tap: { d: nay, n: (x.tap && x.tap.d === nay ? x.tap.n : 0) + 1 } }));
    toast(bacCua(s.diem + cong) > bac ? `${ten} tiến hoá lên bậc ${tenBac[bac]}!` : `Tập xong! ${ten} được ${cong} điểm trưởng thành.`);
  };
  const tu = NGUONG[bac - 1], den = NGUONG[bac];
  return (<>
    {raVuon(s).map((p) => <ConThu key={p.id} p={p} now={now} b={b} act={p.id === s.chinh ? act : ''} dung={p.id === s.chinh && !!mo} chinh={p.id === s.chinh} onBam={bamCon} menu={mo === 'menu' && p.id === s.chinh && (
      <div className="nt-menu" role="group" aria-label={'Chăm sóc ' + ten}>
        <b>{ten} · {tenBac[bac - 1]}</b>
        <i className="nt-tien" role="img" aria-label={den ? `${s.diem}/${den} điểm trưởng thành` : 'Bậc cao nhất'}><i style={{ width: (den ? Math.min(100, ((s.diem - tu) / (den - tu)) * 100) : 100) + '%' }} /></i>
        <span>
          <button type="button" className="nt-btn" onClick={() => setMo('an')} disabled={no}>{no ? '😋 Đã no' : '🍚 Cho ăn'}</button>
          <button type="button" className="nt-btn xanh" onClick={moTap}>💪 Tập {daTap}/{BUOI_NGAY}</button>
        </span>
      </div>)} />)}
      {mo === 'an' && <Hop title={'Hôm nay cho ' + ten + ' ăn gì?'} onClose={() => setMo('')}>
        <p className="nt-ghi">Mỗi ngày một bữa. Món càng ngon thì buổi tập hôm nay càng nhiều điểm.</p>
        <div className="nt-hat">{MON.map((m) => <button key={m.k} type="button" disabled={s.xu < m.gia} onClick={() => choAn(m)}><img src={tranh(m.k)} alt="" /><span><b lang="zh">{m.h}</b> <em>{m.p}</em><small>{m.v} · điểm tập ×{String(m.he).replace('.', ',')}</small></span><Xu n={m.gia} /></button>)}</div>
      </Hop>}
      {mo === 'tap' && <Hop title="Tập luyện cùng nhau" onClose={() => setMo('')}>
        <p className="nt-ghi">Trả lời đúng {CAU_TAP} câu là xong một buổi. Mỗi ngày {BUOI_NGAY} buổi.</p>
        <div className="nt-tap">{TAP.map((t) => <button key={t[0]} type="button" onClick={() => setMo(t[0])}><i aria-hidden="true">{t[1]}</i><b>{t[2]}</b><span lang="zh">{t[3]}</span></button>)}</div>
      </Hop>}
      {LOI[mo] && mo !== 'an' && <CauHoi key={mo + cau} tieuDe={`${TAP.find((t) => t[0] === mo)[2]}: câu ${cau + 1}/${CAU_TAP}`} sai="Làm lại nhé." nut={cau + 1 < CAU_TAP ? 'Câu tiếp theo' : '💪 Vào tập'} onDung={dung} onClose={() => setMo('')} />}
  </>);
}

/** Trứng của Học viên: trả lời đúng đủ số câu thì nở ngẫu nhiên một trong các loài thường */
function Trung({ s, sua, onNo }) {
  const [hoi, setHoi] = useState(false);
  const am = Math.min(s.am || 0, AM_DU - 1);
  const dung = () => { setHoi(false); if (am + 1 >= AM_DU) onNo(); sua((x) => ((x.am || 0) + 1 >= AM_DU ? { ...themCon(x, noTrung()), am: 0, trung: 0 } : { ...x, am: (x.am || 0) + 1 })); };
  return (
    <div className="nt-pet">
      <div className="nt-noi" role="status"><b>{['Trứng đang lạnh', 'Có tiếng động!', 'Sắp nở rồi!'][am]}</b><span>Đã ấm {am}/{AM_DU}. Chưa biết sẽ nở ra ai</span></div>
      <img className={'nt-trung a' + am} src={tranh('trung' + am)} alt="" />
      <button type="button" className="nt-btn" onClick={() => setHoi(true)}>🔥 Ấp trứng</button>
      {hoi && <CauHoi tieuDe="Ấp trứng" sai="Trứng chưa ấm thêm." nut="🔥 Sưởi ấm trứng" onDung={dung} onClose={() => setHoi(false)} />}
    </div>
  );
}

const PetKhoa = () => (
  <div className="nt-pet khoa">
    <div className="nt-noi"><b>Trong trứng có ai đó…</b><span>Thú cưng dành cho Học viên</span></div>
    <img className="nt-trung" src={tranh('trung0')} alt="" />
    <a className="nt-btn" href="#/nang-cap">🔒 Mở khoá thú cưng</a>
  </div>
);

/** Chỗ quản lý: tất cả thú cưng đang có, giao việc và chọn con để chăm */
function QuanLy({ s, now, sua, toast, onTrung, onClose }) {
  const ra = raVuon(s).length;
  const giao = (p, v) => {
    if (p.viec === v) return;
    if (v && !p.viec && ra >= TOI_DA) return toast(`Vườn đủ ${TOI_DA} con rồi, cho một con nghỉ trước nhé.`);
    if (!v && ra < 2) return toast('Để lại ít nhất một con trong vườn nhé.');
    sua((x) => giaoViec(x, p.id, v));
  };
  return (
    <Hop title="Thú cưng của bạn" onClose={onClose}>
      <p className="nt-ghi" style={{ margin: '0 0 10px' }}>Đang ở vườn {ra}/{TOI_DA} con. Mỗi con một việc, những con còn lại nghỉ trong nhà.</p>
      <div className="ql">{s.thu.map((p) => {
        const bac = bacCua(p.diem), tu = NGUONG[bac - 1], den = NGUONG[bac], ten = PETS[p.pet].ten, chinh = p.id === s.chinh;
        return (
          <div key={p.id} className={'ql-con' + (chinh ? ' chinh' : '')}>
            <span className="ql-hinh">{p.pet !== 'tho' ? <img src={anh(coHinh((p.pet === 'mot' ? 'm' + bac : bac === 2 ? 'dung' : 'b' + bac) + (p.mac ? '-ao' : ''))).src} alt="" /> : <Svg viewBox={khungPet(p.pet, bac)} className="pet vui" html={hinhPet(p.pet, bac, p.mon)} />}</span>
            <span className="ql-ten"><b>{ten}</b> <em lang="zh">{PETS[p.pet].h}</em><small>Bậc {bac}: {TEN_BAC(p.pet)[bac - 1]} · {den ? `${p.diem}/${den} điểm` : 'bậc cao nhất'} · {p.an === ngay(now) ? 'đã no' : 'đang đói'}</small><i className="nt-tien"><i style={{ width: (den ? Math.min(100, ((p.diem - tu) / (den - tu)) * 100) : 100) + '%' }} /></i></span>
            {chinh ? <span className="ql-dang">Đang chăm</span> : p.viec && <button type="button" className="nt-btn phu" onClick={() => { sua((x) => chamCon(x, p.id)); onClose(); }}>Chăm</button>}
            <span className="ql-viec" role="group" aria-label={'Việc của ' + ten}>{Object.entries(VIEC).map(([v, [i, t]]) => <button key={v} type="button" aria-pressed={p.viec === v} onClick={() => giao(p, v)}><i aria-hidden="true">{i}</i>{t}</button>)}</span>
          </div>
        );
      })}
        <button type="button" className="ql-trung" onClick={onTrung}><img src={tranh('trung' + Math.min(s.am || 0, AM_DU - 1))} alt="" /><span><b>{s.trung || !s.thu.length ? 'Trứng đang ấp' : 'Ấp thêm trứng'}</b><small>{s.trung || !s.thu.length ? `Đã ấm ${s.am || 0}/${AM_DU}, bấm để ấp tiếp` : 'Nở ngẫu nhiên một loài. Bản thử chưa tính phí trứng'}</small></span></button>
      </div>
    </Hop>
  );
}

const TAT_CA = Object.values(MANH).flat(), soTui = (s) => TAT_CA.reduce((t, z) => t + (s.chu[z] || 0), 0) + Object.values(s.hat).reduce((a, b) => a + b, 0);
/** Túi đồ: mảnh chữ nhặt được và hạt giống lai được */
function Tui({ s, onGhep, onClose }) {
  const manh = TAT_CA.filter((z) => s.chu[z] > 0), hat = CAY_LAI.filter((c) => s.hat[c.k] > 0);
  return (
    <Hop title="Túi đồ" onClose={onClose}>
      <h4 className="lc-hang">Mảnh chữ</h4>
      {manh.length ? <><div className="lc-khay tui">{manh.map((z) => <span key={z}><b lang="zh">{z}</b><small>có {s.chu[z]}</small></span>)}</div><button type="button" className="nt-btn lc-lai" onClick={onGhep}>🌱 Đem đi ghép</button></> : <p className="nt-ghi">Chưa có mảnh nào.</p>}
      <h4 className="lc-hang">Hạt giống lai được</h4>
      {hat.length ? <div className="lc-khay tui">{hat.map((c) => <span key={c.k}><img src={tranh(c.k + 3)} alt="" /><small>{c.v} · {s.hat[c.k]}</small></span>)}</div> : <p className="nt-ghi">Chưa có hạt nào.</p>}
      <h4 className="lc-hang">Nhặt mảnh chữ ở đâu?</h4>
      <ul className="lc-nguon">{Object.entries(HANG).map(([h, g]) => <li key={h}>Hái {g.tu}: rơi mảnh hạng {g.ten}, tỉ lệ {g.roi * 100}%</li>)}</ul>
    </Hop>
  );
}

/** Lai cây: bỏ bộ thủ (mua) và mảnh chữ (nhặt khi hái) vào ô tuỳ ý. Bấm Ghép là trừ xu, đúng hay sai cũng trừ. Mảnh chữ chỉ mất khi ra tên cây */
function LaiCay({ s, sua, onClose }) {
  const [o, setO] = useState(['', '', '', '']), [kq, setKq] = useState(null); // kq = kết quả ghép, thêm .lai = quay | trung | truot
  const co = (z) => s.chu[z] || 0, quay = kq?.lai === 'quay', can = {}; o.forEach((z) => { if (z) can[z] = (can[z] || 0) + 1; });
  const xong = kq?.lai === 'trung' || kq?.lai === 'truot';
  const tien = giaGhep(o), conLaiZ = (z) => (BO[z] ? 1 : co(z) - (xong ? 0 : can[z] || 0));
  const dat = (z) => { if (quay || conLaiZ(z) < 1) return; setKq(null); setO((a) => { const i = a.indexOf(''); return i < 0 ? a : a.map((q, j) => (j === i ? z : q)); }); };
  const bo = (i) => { if (quay) return; setKq(null); setO((a) => a.map((q, j) => (j === i ? '' : q))); };
  const lam = () => {
    if (quay) return;
    const r = ghep(o); if (r.loai === 'thieu') return setKq(r);
    if (Object.entries(can).some(([z, n]) => !BO[z] && n > co(z))) return setKq({ loai: 'het', chu: [] });
    if (s.xu < tien) return setKq({ loai: 'ngheo', chu: [] });
    if (r.loai === 'khong') { setKq({ ...r, mat: tien }); return sua((x) => ({ ...x, xu: x.xu - tien })); }
    say(r.cay ? r.cay.h : r.chu.map((c) => c[0]).join('，'));
    const c = r.cay, moi = c ? [c.tach.map((t) => [...t].join(' + ')).join(', ') + ` = ${c.h} ${c.v}`] : r.chu.map((x, i) => { const p = o[0] ? i : 1; return `${o[p * 2]} + ${o[p * 2 + 1]} = ${x[0]} ${x[2]}`; }), nho = (x) => [...new Set([...moi, ...(x.biet || [])])];
    if (!c) { setKq({ ...r, mat: tien }); return sua((x) => ({ ...x, xu: x.xu - tien, biet: nho(x) })); }
    const trung = Math.random() < TI_LE; setKq({ ...r, lai: 'quay' }); // bản thật do máy chủ quay
    sua((x) => { const chu = { ...x.chu }; Object.entries(can).forEach(([z, n]) => { if (!BO[z]) chu[z] = Math.max(0, (chu[z] || 0) - n); }); return { ...x, xu: x.xu - tien, chu, biet: nho(x), hat: trung ? { ...x.hat, [c.k]: (x.hat[c.k] || 0) + 1 } : x.hat }; });
    setTimeout(() => setKq({ ...r, lai: trung ? 'trung' : 'truot', mat: tien }), 1300);
  };
  const O = (i) => <button key={i} type="button" lang="zh" className={o[i] ? 'co' : ''} aria-label={o[i] ? 'Bỏ chữ ' + o[i] : 'Ô trống'} onClick={() => bo(i)}>{o[i] || '+'}</button>;
  const ten = kq && (kq.cay ? [[kq.cay.h, kq.cay.p, kq.cay.v]] : kq.chu);
  const loi = !kq ? 'Bấm chữ bên dưới để bỏ vào ô, rồi bấm Ghép.' : kq.lai === 'quay' ? 'Đang ghép…' : kq.lai === 'trung' ? `Trúng rồi! Bạn được một hạt ${kq.cay.v}. Bấm ô đất trống để gieo.` : kq.lai === 'truot' ? `Ra cây ${kq.cay.v}, nhưng chưa trúng hạt. Mất ${kq.mat} xu và mảnh chữ.` : { chu: `Có chữ này, nhưng không phải tên cây. Mất ${kq.mat} xu.`, thieu: 'Mỗi chữ cần đủ hai phần.', khong: `Không ghép ra chữ nào. Mất ${kq.mat} xu.`, het: 'Bạn hết mảnh chữ này rồi, hái cây để nhặt thêm nhé.', ngheo: `Cần ${tien} xu, bạn có ${s.xu} xu.` }[kq.loai];
  const gian = (ds) => <div className="lc-khay">{ds.map((z) => <button key={z} type="button" onClick={() => dat(z)} disabled={quay || !o.includes('') || conLaiZ(z) < 1}><b lang="zh">{z}</b><small>{BO[z] ? GIA_BO + ' xu' : 'còn ' + Math.max(0, conLaiZ(z))}</small></button>)}</div>;
  return (
    <Hop title="Lai cây từ chữ" onClose={onClose}>
      <div className={'lc-ban ' + (kq?.lai || '')}>
        <div className="lc-o"><span>{O(0)}{O(1)}</span><span>{O(2)}{O(3)}</span></div>
        <div className="lc-ra">{ten?.length > 0 ? <>{kq.cay && <img src={tranh(kq.cay.k + 3)} alt="" />}<div>{ten.map((c, i) => <p key={i}><b lang="zh">{c[0]}</b> <em>{c[1]}</em> {c[2]}</p>)}</div></> : <p className="nt-ghi">Hai ô đầu là một chữ. Tên cây có hai chữ thì dùng thêm hai ô sau.</p>}</div>
        <p className="nt-ghi lc-loi" role="status">{loi}</p>
        <button type="button" className="nt-btn lc-lai" disabled={!o.some(Boolean) || quay} onClick={lam}>{xong ? 'Ghép lại' : 'Ghép'}{o.some(Boolean) && ` · ${tien} xu`}</button>
        <p className="nt-ghi">Bạn có {s.xu} xu. Ghép sai vẫn mất xu. Ra tên cây thì trúng hạt giống {TI_LE * 100}%.</p>
      </div>
      <h4 className="lc-hang">Bộ thủ</h4>{gian(Object.keys(BO))}
      <h4 className="lc-hang">🎒 Mảnh chữ trong túi</h4>{TAT_CA.some((z) => co(z) > 0) ? gian(TAT_CA.filter((z) => co(z) > 0)) : <p className="nt-ghi">Túi chưa có mảnh nào. Hái cây để nhặt mảnh chữ nhé.</p>}
      {s.biet?.length > 0 && <><h4 className="lc-hang">Đã ghép ra</h4><ul className="lc-biet">{s.biet.map((t) => <li key={t}>{t}</li>)}</ul></>}
    </Hop>
  );
}

export default function Farm() {
  const { user, store } = useApp(), may = useTrangThaiMay(store, user);
  if (may.cho) return <section className="sk soon"><p>Đang mở nông trại của bạn…</p></section>;
  return <SanVuon key={user ? user.id : 'khach'} user={user} may={may.tt} />;
}

const LUU = { xong: 'Nông trại được lưu theo tài khoản, đổi máy vẫn còn.', dang: 'Đang lưu nông trại theo tài khoản…', loi: 'Chưa lưu được lên tài khoản, web sẽ tự thử lại. Bạn vẫn chơi tiếp được trên máy này.', chua: 'Nông trại được lưu trên trình duyệt này: đổi máy sẽ chưa thấy, xoá dữ liệu trình duyệt là mất.' };
const HEP = '(max-width:700px)';
const OVe = memo(({ uot, k, buoc }) => <Svg viewBox="-100 -96 200 172" html={oHinh(uot, k, buoc)} />);

function SanVuon({ user, may }) {
  const { tier, toast } = useApp();
  const [s, setS] = useState(() => doc(user));
  const [, nhip] = useState(0);
  const [gieo, setGieo] = useState(null); // ô đang chọn hạt
  const [tuoi, setTuoi] = useState(null); // ô đang trả lời để tưới
  const [suuTap, setSuuTap] = useState(false);
  const [cho, setCho] = useState(false);
  const [lai, setLai] = useState(false), [tui, setTui] = useState(false);
  const [quanLy, setQuanLy] = useState(false);
  const [xemTrung, setXemTrung] = useState(true); // có cả trứng lẫn thú thì bảng dưới hiện cái nào
  const [thuDT, setThuDT] = useState(null);
  const [troi, doiTroi] = useThoiTiet();
  const [bay, setBay] = useState(null); // chữ bay lên khi tưới, hái
  const [doc_, setDoc] = useState(() => matchMedia(HEP).matches);
  useEffect(() => { const m = matchMedia(HEP), on = () => setDoc(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, []);
  const b = doc_ ? BO_CUC.doc : BO_CUC.ngang, dong = useMemo(() => cuDong(b), [b]);
  const coTrung = !s.pet || (!!s.trung && xemTrung);
  const choThu = { left: (b.thu[0] / b.w) * 100 + '%', bottom: 100 - (b.thu[1] / b.h) * 100 + '%', '--w': b.thu[2] + 'cqw' };
  const hocVien = tier === 'student' || tier === 'staff';
  const now = gioNay(s);
  useEffect(() => { const t = setInterval(() => nhip((x) => x + 1), 15000); return () => clearInterval(t); }, []);
  // mở nông trại ở tab khác thì tab này lấy theo bản mới nhất, không ghi đè
  useEffect(() => { const on = () => setS(doc(user)); window.addEventListener('storage', on); window.addEventListener('mot-nt-moi', on); return () => { window.removeEventListener('storage', on); window.removeEventListener('mot-nt-moi', on); }; }, [user]);
  const sua = (f) => { setS(ghi(user, f(doc(user)))); };
  const datO = (x, i, v) => x.o.map((p, j) => (j === i ? v : p));

  const trangTay = s.xu < CROPS[0].gia && s.o.every((p) => !p);
  const gia = (c) => (trangTay && c === CROPS[0] ? 0 : c.gia);
  const trong = (c) => {
    const i = gieo; setGieo(null); say(c.h);
    if (c.lai) return sua((x) => (x.o[i] || !x.hat[c.k] ? x : { ...x, hat: { ...x.hat, [c.k]: x.hat[c.k] - 1 }, o: datO(x, i, { k: c.k, n: 0, t: gioNay(x) }) }));
    sua((x) => (x.o[i] || x.xu < gia(c) ? x : { ...x, xu: x.xu - gia(c), o: datO(x, i, { k: c.k, n: 0, t: gioNay(x) }) }));
  };
  const daTuoi = () => { const i = tuoi; setTuoi(null); setBay({ i, t: '💧💧💧', id: Date.now() }); sua((x) => (oDat(x.o[i], gioNay(x)).tt === 'khat' ? { ...x, o: datO(x, i, { ...x.o[i], n: x.o[i].n + 1, t: gioNay(x) }) } : x)); };
  const hai = (i, c) => {
    sua((x) => { const y = haiO(x, i), r = Object.keys(y.chu).find((z) => y.chu[z] > (x.chu[z] || 0)); if (r) setTimeout(() => toast(`Nhặt được mảnh chữ ${r}, đã cất vào túi.`), 0); return y; });
    say(c.h); setBay({ i, t: '+' + c.ban + ' xu', id: Date.now() });
  };
  const haiHet = () => {
    const so = s.o.filter((p) => oDat(p, now).tt === 'chin').length;
    if (!so) return toast('Chưa có cây nào chín.');
    sua((x) => x.o.reduce((a, _, i) => haiO(a, i), x));
    toast(`Đã hái ${so} ô.`);
  };
  const NUT = [['gio', 'Hái hết', haiHet], ['sach', 'Bộ sưu tập', () => setSuuTap(true)], ['sap', 'Cửa hàng', () => (hocVien ? setCho(true) : toast('Cửa hàng quần áo dành cho Học viên.'))], ['mam', 'Lai cây', () => setLai(true)], ['trung0', 'Thú cưng', () => (hocVien ? setQuanLy(true) : toast('Thú cưng dành cho Học viên.'))], ['ban', 'Bạn bè', () => toast('Thăm vườn bạn bè sắp mở.')]];
  const bam = (i, o) => (o.tt === 'trong' ? setGieo(i) : o.tt === 'khat' ? setTuoi(i) : o.tt === 'chin' ? hai(i, o.c) : toast(`${o.c.h} (${o.c.v}) đang lớn, còn ${conLai(o.con)}.`));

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
          const o = oDat(p, now), [x, y, z] = viTri(b, i);
          const nhan = { trong: 'Gieo hạt', khat: 'Tưới', chin: 'Hái', lon: o.con ? conLai(o.con) : '' }[o.tt];
          const cho = { left: (x / b.w) * 100 + '%', top: (y / b.h) * 100 + '%', width: (b.o / b.w) * 100 + '%' };
          return (
            <div key={i} className="nt-bo">
              <button type="button" className="nt-o" style={cho} onClick={() => bam(i, o)} aria-label={`Ô ${i + 1}: ${o.c ? o.c.h + ' ' + o.c.v + ', ' : ''}${nhan}`} />
              <div className={'nt-tile ' + o.tt} style={{ ...cho, zIndex: z + 1 }} aria-hidden="true">
                <OVe uot={o.tt === 'lon' || o.tt === 'chin'} k={o.c ? p.k : ''} buoc={o.buoc} />
                {bay && bay.i === i && <b className="nt-bay" key={bay.id}>{bay.t}</b>}
              </div>
              <span className={'nt-nhan ' + o.tt} style={{ left: cho.left, top: ((y + b.o * 0.27) / b.h) * 100 + '%' }} aria-hidden="true">{{ trong: '🌱', khat: '💧', chin: '🧺', lon: '⏳' }[o.tt]}</span>
            </div>
          );
        })}
        {hocVien && s.pet && <Dan key={s.chinh ? 'dan' : ''} s={s} now={now} sua={sua} toast={toast} b={b} thuDT={thuDT} />}
        {(!hocVien || coTrung) && <div className="nt-cho nt-bang" style={choThu}>{hocVien ? <Trung s={s} sua={sua} onNo={() => setXemTrung(false)} /> : <PetKhoa />}</div>}
      </div>
      <nav className={'nt-nut' + (doc_ ? ' duoi' : '')} aria-label="Chức năng nông trại">{NUT.map(([k, t, f]) => <button key={k} type="button" onClick={f}><img src={tranh(k)} alt="" /><span>{t}</span></button>)}</nav>
      <p className="nt-ghi">Gieo hạt, trả lời đúng để tưới, rồi hái bán lấy xu nông trại.{hocVien && s.pet && ' Bấm vào thú cưng để cho ăn hoặc tập.'}</p>
      <p className="nt-ghi">{LUU[may]}</p>
      {(import.meta.env.DEV || window.MOT_THU) && <p className="nt-ghi"><button type="button" className="nt-btn phu" onClick={() => sua((x) => ({ ...x, tua: (x.tua || 0) + 6 * 3600e3 }))}>⏩ Tua 6 giờ</button>{' '}<button type="button" className="nt-btn phu" onClick={() => sua((x) => ({ ...x, tua: (x.tua || 0) + 24 * 3600e3 }))}>⏩ Tua 1 ngày</button>{' '}<button type="button" className="nt-btn phu" onClick={() => sua((x) => ({ ...x, trung: 1, am: 0 })) || setXemTrung(true)}>🥚 Lấy trứng mới</button>{' '}{hocVien && <button type="button" className="nt-btn phu" onClick={() => sua((x) => themCon({ ...x, trung: 0, am: 0 }, 'rong', 100))}>🐲 Gọi rồng con</button>}{' '}{hocVien && <button type="button" className="nt-btn phu" onClick={() => sua((x) => themCon({ ...x, trung: 0, am: 0 }, 'mot', 100))}>🐞 Gọi mọt con</button>}{' '}{s.pet && <button type="button" className="nt-btn phu" onClick={() => sua((x) => ({ ...x, diem: NGUONG[bacCua(x.diem) % 6] }))}>⭐ Đổi bậc</button>}{' '}<button type="button" className="nt-btn phu" onClick={() => sua((x) => ({ ...x, xu: x.xu + 200 }))}>+200 xu</button>{' '}<button type="button" className="nt-btn phu" onClick={() => { sua((x) => { const chu = { ...x.chu }; Object.values(MANH).flat().forEach((z) => { chu[z] = (chu[z] || 0) + 1; }); return { ...x, chu }; }); toast('Đã thêm mỗi mảnh chữ một cái.'); }}>🧩 Tặng mảnh chữ</button>{' '}<button type="button" className="nt-btn phu" onClick={doiTroi}>🌦️ Đổi thời tiết</button>{hocVien && s.pet && <>{' '}<select className="nt-btn phu" aria-label="Xem thử động tác" value="" onChange={(e) => setThuDT({ a: e.target.value })}><option value="">🎬 Xem động tác</option>{[['an', 'Ăn'], ['ngu', 'Ngủ'], ['vo', 'Võ'], ['doc', 'Đọc sách'], ['hat', 'Hát'], ['doi', 'Đói'], ['chay', 'Bay tại chỗ']].map(([a, t]) => <option key={a} value={a}>{t}</option>)}</select></>} Các nút này chỉ có ở bản thử.</p>}

      {tui && <Tui s={s} onGhep={() => { setTui(false); setLai(true); }} onClose={() => setTui(false)} />}
      {lai && <LaiCay s={s} sua={sua} onClose={() => setLai(false)} />}
      {quanLy && <QuanLy s={s} now={now} sua={sua} toast={toast} onClose={() => { setQuanLy(false); setXemTrung(false); }} onTrung={() => { sua((x) => (x.trung ? x : { ...x, trung: 1, am: x.am || 0 })); setQuanLy(false); setXemTrung(true); }} />}
      {gieo !== null && (
        <Hop title="Chọn hạt giống" onClose={() => setGieo(null)}>
          <div className="nt-hat">{CAY_LAI.filter((c) => s.hat[c.k] > 0).map((c) => (
            <button key={c.k} type="button" onClick={() => trong(c)}>
              <img src={tranh(c.k + 3)} alt="" />
              <span><b lang="zh">{c.h}</b> <em>{c.p}</em><small>{c.v} · hái được {c.lua} lần, mỗi lần chờ {c.gio / 24} ngày · bán {c.ban} xu</small></span>
              <strong>Có {s.hat[c.k]}</strong>
            </button>
          ))}{CROPS.map((c) => (
            <button key={c.k} type="button" disabled={s.xu < gia(c)} onClick={() => trong(c)}>
              <img src={tranh(c.k + 3)} alt="" />
              <span><b lang="zh">{c.h}</b> <em>{c.p}</em><small>{c.v} · tưới {c.tuoi} lần · bán {c.ban} xu</small></span>
              {gia(c) ? <Xu n={gia(c)} /> : <strong>Mọt tặng</strong>}
            </button>
          ))}</div>
        </Hop>
      )}
      {cho && (
        <Hop title="Cửa hàng quần áo" onClose={() => setCho(false)}>
          <p className="nt-ghi">Áo mặc cho {s.pet ? PETS[s.pet].ten : 'thú cưng'} bạn đang chăm, mua một lần là con rồng nào cũng mặc được. Thỏ và mọt chưa có áo.</p>
          <div className="nt-hat"><button type="button" disabled={!s.do.aogam && s.xu < GIA_AO} onClick={() => sua((x) => (x.do.aogam ? { ...x, mac: x.mac ? '' : 'aogam' } : x.xu < GIA_AO ? x : { ...x, xu: x.xu - GIA_AO, do: { ...x.do, aogam: 1 }, mac: 'aogam' }))}>
            <img src={tranh('aogam')} alt="" /><span><b lang="zh">马甲</b> <em>mǎjiǎ</em><small>áo gi lê gấm đỏ{s.do.aogam ? (s.mac ? ' · đang mặc' : ' · đã có') : ''}</small></span>{s.do.aogam ? <strong>{s.mac ? 'Cởi ra' : 'Mặc vào'}</strong> : <Xu n={GIA_AO} />}
          </button></div>
        </Hop>
      )}
      {suuTap && (
        <Hop title="Bộ sưu tập cây" onClose={() => setSuuTap(false)}>
          <div className="nt-suu">{[...CROPS, ...CAY_LAI].map((c) => { const n = s.chin[c.k] || 0; return (
            <button key={c.k} type="button" className={n ? '' : 'chua'} disabled={!n} onClick={() => say(c.h)}>
              <img src={tranh(c.k + 3)} alt="" /><b lang="zh">{n ? c.h : '？'}</b><em>{n ? c.p : 'chưa hái'}</em><small>{n ? `${c.v} · đã hái ${n}` : c.lai ? 'Lai để mở' : 'Trồng để mở'}</small>
            </button>); })}</div>
        </Hop>
      )}
      {tuoi !== null && s.o[tuoi] && <CauHoi c={oDat(s.o[tuoi], now).c} tieuDe={'Tưới ' + oDat(s.o[tuoi], now).c.v} sai="Cây vẫn khát." nut="💧 Tưới cây" onDung={daTuoi} onClose={() => setTuoi(null)} />}
    </section>
  );
}
