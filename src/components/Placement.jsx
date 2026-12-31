// Bài test xếp bậc cho Học viên mới kích hoạt: nút nổi góc phải dưới → chọn trình độ → 5 câu nghe + 5 câu đọc
// lấy ngẫu nhiên từ đề thi thử HSK tương ứng (public/placement/hskN.json, trích từ bộ đề Luyện thi HSK).
// Đúng ≥ 6/10 → đánh dấu đã học mọi chặng từ đầu tới HSK N (placement_pass), ẩn nút vĩnh viễn.
// Chọn "Mới bắt đầu" → ghi progress.placement.beginner, ẩn nút. Chưa làm → lần sau vẫn hiện nút.
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { navigate, useRoute } from '../router.jsx';
import { stageLevel } from '../services/model.js';
import { Modal } from './Overlays.jsx';

const N_EACH = 5, PASS = 6;
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cache = {};
async function loadBank(lv) {
  if (!cache[lv]) cache[lv] = fetch('placement/hsk' + lv + '.json').then((r) => { if (!r.ok) throw new Error('Không tải được đề HSK' + lv); return r.json(); });
  try { return await cache[lv]; } catch (e) { delete cache[lv]; throw e; }
}
// 5 nghe + 5 đọc, mỗi câu từ một đề khác nhau nếu được
function pick(items, sk) {
  const out = [], used = new Set();
  for (const it of shuffle(items.filter((x) => x.sk === sk))) {
    const ex = it.id.split('-')[1];
    if (used.has(ex) && out.length < N_EACH && items.length > 40) continue;
    out.push(it); used.add(ex);
    if (out.length === N_EACH) break;
  }
  return out;
}

const Line = ({ l, big }) => <div className={'pl-ln' + (big ? ' big' : '')}>{l[1] && <span lang="zh">{l[1]}</span>}{l[0] && <small>{l[0]}</small>}</div>;

// Phát đúng đoạn của câu nghe trong file đề (mốc bắt đầu–kết thúc)
// Mỗi câu nghe là một file riêng (public/placement/audio/hskN/…mp3, cắt sẵn đúng đoạn của câu trong file đề):
// Cloudflare không cho tải từng phần file mp3 và nhiều file đề là VBR, nên tua giữa file đề không chính xác.
function Clip({ src }) {
  const ref = useRef(null);
  const [state, setState] = useState('idle'); // idle | loading | playing | err
  useEffect(() => () => { if (ref.current) ref.current.pause(); }, []);
  const play = () => {
    let a = ref.current;
    if (!a) {
      a = ref.current = new Audio(src); a.preload = 'auto';
      a.onended = () => setState('idle');
      a.onerror = () => setState('err');
    }
    setState('loading');
    a.currentTime = 0;
    a.play().then(() => setState('playing'), () => setState('err'));
  };
  return (
    <button type="button" className={'pl-play' + (state === 'playing' ? ' on' : '')} onClick={state === 'playing' ? () => { ref.current.pause(); setState('idle'); } : play}>
      {state === 'playing' ? '⏸ Đang phát…' : state === 'loading' ? '⏳ Đang tải âm thanh…' : state === 'err' ? '⚠️ Không phát được, bấm thử lại' : '▶ Nghe câu hỏi'}
    </button>
  );
}

function Quiz({ lv, onDone, onBack, busy }) {
  const [qs, setQs] = useState(null);
  const [ins, setIns] = useState([]);
  const [err, setErr] = useState('');
  const [i, setI] = useState(0);
  const [ans, setAns] = useState({});
  useEffect(() => {
    loadBank(lv).then((b) => { setIns(b.ins || []); setQs([...pick(b.items, 'L'), ...pick(b.items, 'R')]); }, (e) => setErr(e.message));
  }, [lv]);
  if (err) return <div className="pl-box"><p>{err}</p><div className="row-btns"><button type="button" className="btn-s" onClick={onBack}>‹ Chọn lại</button></div></div>;
  if (!qs) return <div className="pl-box"><p className="muted">Đang chuẩn bị đề HSK{lv}…</p></div>;
  const q = qs[i], last = i === qs.length - 1, chosen = ans[q.id];
  const finish = () => onDone(ans); // máy chủ chấm, đề tải về không có đáp án
  return (
    <div className="pl-box">
      <div className="pl-top"><span className="pl-sk">{q.sk === 'L' ? '🎧 Nghe' : '📖 Đọc'}</span><span>Câu {i + 1}/{qs.length}</span></div>
      <div className="pl-bar"><i style={{ width: ((i + 1) / qs.length) * 100 + '%' }} /></div>
      {ins[q.i] && <p className="pl-ins">{ins[q.i]}</p>}
      {q.sk === 'L' && <Clip key={q.id} src={q.clip} />}
      {q.pas && <div className="pl-pas">{q.pas.map((p, k) => <p key={k} lang="zh">{p}</p>)}</div>}
      {q.s.map((l, k) => <Line key={k} l={l} big />)}
      {q.q && <div className="pl-q">★ <Line l={q.q} /></div>}
      <div className="pl-opts" role="radiogroup">
        {q.o.map((o, k) => (
          <button key={k} type="button" role="radio" aria-checked={chosen === k} className={'pl-opt' + (chosen === k ? ' on' : '')} onClick={() => setAns({ ...ans, [q.id]: k })}>
            <b>{'ABCDEF'[k]}</b><Line l={o} />
          </button>
        ))}
      </div>
      <div className="row-btns pl-nav">
        {i > 0 ? <button type="button" className="btn-s" onClick={() => setI(i - 1)}>‹ Câu trước</button> : <button type="button" className="btn-s" onClick={onBack}>‹ Chọn lại bậc</button>}
        <button type="button" className="btn-p" disabled={chosen === undefined || busy} onClick={last ? finish : () => setI(i + 1)}>{last ? 'Nộp bài' : 'Câu tiếp ›'}</button>
      </div>
    </div>
  );
}

export function PlacementFab() {
  const { tier, user, progress, setProgress, store, setUser, reload, content, toast } = useApp();
  const path = useRoute();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState('pick'); // pick | quiz | pass | fail
  const [lv, setLv] = useState(0);
  const [score, setScore] = useState(0);
  const [busy, setBusy] = useState(false);
  const [round, setRound] = useState(0); // mỗi lần chọn bậc là một đề ngẫu nhiên mới
  const pl = progress && progress.placement;
  // chỉ Học viên chưa từng xếp bậc (chưa qua bài test, chưa chọn "Mới bắt đầu"); đang mở popup thì vẫn giữ để xem kết quả
  if (!open && (tier !== 'student' || !user || (pl && (pl.passed || pl.beginner)) || path.startsWith('/admin'))) return null;
  const close = () => { setOpen(false); setStep('pick'); };
  const beginner = async () => { await setProgress({ placement: { beginner: true, at: Date.now() } }); close(); toast('Chúc bạn học tốt! Hãy bắt đầu từ chặng đầu tiên của Lộ trình nhé.'); };
  const done = async (answers) => {
    setBusy(true);
    try {
      const r = await store.nopXepBac(lv, answers); setScore(r.dung);
      if (!r.dat) return setStep('fail');
      if (r.user) setUser(r.user); await reload(); setStep('pass');
    } catch (e) { toast(e.message, 'err'); } finally { setBusy(false); }
  };
  const next = content && content.stages.find((s) => stageLevel(s) === lv + 1);
  return (
    <>
      {!open && <button type="button" className="pl-fab" onClick={() => setOpen(true)}><span aria-hidden="true">🎯</span> Kiểm tra trình độ</button>}
      {open && (
        <Modal title="🎯 Kiểm tra trình độ" onClose={close} wide={step === 'quiz'}>
          {step === 'pick' && (
            <div className="pl-box">
              <p>Bạn đang ở trình độ nào? Chọn bậc HSK bạn đã học xong, Mọt sẽ cho bạn làm nhanh <b>10 câu</b> ({N_EACH} câu nghe + {N_EACH} câu đọc) lấy từ đề thi thử HSK. Đúng từ <b>{PASS} câu</b> là qua: Lộ trình mở thẳng tới bậc tiếp theo.</p>
              <div className="pl-lvs">
                <button type="button" className="pl-lv new" onClick={beginner}>🌱 Mới bắt đầu</button>
                {[1, 2, 3, 4, 5, 6].map((n) => <button key={n} type="button" className="pl-lv" onClick={() => { setLv(n); setRound((r) => r + 1); setStep('quiz'); }}>HSK{n}</button>)}
              </div>
              <small className="muted">Cần có loa hoặc tai nghe cho phần nghe.</small>
            </div>
          )}
          {step === 'quiz' && <Quiz key={lv + '-' + round} lv={lv} onBack={() => setStep('pick')} onDone={done} busy={busy} />}
          {step === 'quiz' && busy && <p className="muted">Đang chấm bài…</p>}
          {step === 'pass' && (
            <div className="pl-box pl-res ok">
              <div className="big">🎉 {score}/10</div>
              <p><b>Chúc mừng, bạn đã qua bài kiểm tra HSK{lv}!</b> Mọt đã đánh dấu các chặng từ đầu Lộ trình tới HSK{lv} là đã học.{next ? ' Chặng ' + next.title + ' đã mở để bạn học tiếp.' : ''}</p>
              <div className="row-btns">
                <button type="button" className="btn-p" onClick={() => { close(); navigate(next ? '/lo-trinh/' + next.id : '/lo-trinh'); }}>{next ? 'Học ' + next.title + ' ›' : 'Xem Lộ trình ›'}</button>
              </div>
            </div>
          )}
          {step === 'fail' && (
            <div className="pl-box pl-res">
              <div className="big">{score}/10</div>
              <p><b>Bạn cần phải ôn lại nhiều hơn, vui lòng chọn lại bậc thấp hơn nhé.</b> (Cần đúng từ {PASS} câu.)</p>
              <div className="row-btns"><button type="button" className="btn-p" onClick={() => setStep('pick')}>Chọn lại bậc</button></div>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
