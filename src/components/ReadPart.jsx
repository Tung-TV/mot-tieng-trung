// Bài đọc của bài học: nghe cả bài / từng câu, bật tắt pinyin + dịch, từ mới gạch chân, câu hỏi có giải thích.
// Dữ liệu lesson.reading = { t: [chữ Hán, nghĩa, pinyin], x: [[câu, pinyin, nghĩa] | null (xuống đoạn)], q: [{ q, p, v, o, a, why, op }] }
import { useEffect, useMemo, useRef, useState } from 'react';
import { baoCham } from '../farm/cham.js';
import { say, stopSay } from '../services/speech.js';

const HAN = /[\u4e00-\u9fff]/;
const KEY = 'mot-doc';
const RATES = [0.8, 0.6, 1];
const prefs = () => { try { return { py: true, vi: false, rate: 0.8, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { py: true, vi: false, rate: 0.8 }; } };

// giọng đọc thu sẵn (window.MotAm): chỉ tải khi mở tab; không có câu nào thì dùng giọng của máy
let amLoading = null;
const loadAm = () => {
  if (window.MotAm) return Promise.resolve();
  if (!amLoading) amLoading = new Promise((res) => {
    const s = document.createElement('script'); s.src = 'luyen/am.js'; s.onload = res; s.onerror = () => { amLoading = null; res(); };
    document.head.appendChild(s);
  });
  return amLoading;
};
function speak(text, rate, done, key = text) {
  const tts = () => { if (!say(text, rate, done)) done && done(); };
  if (window.MotAm && window.MotAm.co(key)) { stopSay(); if (window.MotAm.doc(key, rate, done, tts)) return; }
  tts();
}
const hush = () => { stopSay(); if (window.MotAm) window.MotAm.dung(); };

/** “李老师：你好！” → tên người nói tách riêng, pinyin bớt phần tên */
function parts([z, p, v]) {
  const m = /^([\u4e00-\u9fff]{2,4})：(?=[^“])/.exec(z);
  if (!m || !/^[^:]{1,20}: /.test(v || '')) return { name: '', z, p: p || '' };
  return { name: m[1], z: z.slice(m[0].length), p: (p || '').split(' ').slice(m[1].length).join(' ') };
}
function Ruby({ z, p, words }) {
  const mark = new Set();
  words.forEach((w) => { for (let i = z.indexOf(w.h); i >= 0; i = z.indexOf(w.h, i + 1)) for (let j = 0; j < w.h.length; j++) mark.add(i + j); });
  const py = p ? p.split(' ') : []; let k = 0;
  return [...z].map((c, i) => (HAN.test(c) ? <ruby key={i} className={mark.has(i) ? 'w' : undefined}>{c}<rt>{py[k++] || ''}</rt></ruby> : <span key={i} className="z">{c}</span>));
}

export default function ReadPart({ reading, vocab, level, onScore }) {
  const [st, setSt] = useState(prefs);
  const [open, setOpen] = useState(-1);
  const [on, setOn] = useState(-1);
  const [all, setAll] = useState(false);
  const [ans, setAns] = useState({});
  const run = useRef(0), box = useRef(null);
  const set = (patch) => setSt((s) => { const n = { ...s, ...patch }; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* */ } return n; });
  const rate = useRef(st.rate); rate.current = st.rate;
  useEffect(() => { loadAm(); return () => { run.current++; hush(); }; }, []);

  const x = useMemo(() => (reading && reading.x) || [], [reading]);
  const full = useMemo(() => x.filter(Boolean).map((s) => s[0]).join('|'), [x]);
  const words = useMemo(() => {
    let rest = full;
    return [...vocab].filter((w) => w.h && !/[/\s(（]/.test(w.h)).sort((a, b) => b.h.length - a.h.length)
      .filter((w) => { if (!rest.includes(w.h)) return false; rest = rest.split(w.h).join('|'); return true; })
      .sort((a, b) => full.indexOf(a.h) - full.indexOf(b.h));
  }, [vocab, full]);
  if (!x.length) return <div className="lsn-soon"><span className="em">📖</span>Bài đọc của bài này đang được Mọt cập nhật.</div>;

  const stop = () => { run.current++; hush(); setAll(false); setOn(-1); };
  const one = (i) => { stop(); const me = run.current; setOpen(open === i ? -1 : i); setOn(i); speak(parts(x[i]).z, rate.current, () => me === run.current && setOn(-1), x[i][0]); };
  const playAll = () => {
    if (all) { stop(); return; }
    stop(); setAll(true); const me = run.current;
    const next = (i) => {
      if (me !== run.current) return;
      while (i < x.length && !x[i]) i++;
      if (i >= x.length) { setAll(false); setOn(-1); return; }
      setOn(i);
      const el = box.current && box.current.querySelector('[data-i="' + i + '"]');
      if (el) { const r = el.getBoundingClientRect(); if (r.top < 90 || r.bottom > window.innerHeight - 40) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      speak(parts(x[i]).z, rate.current, () => setTimeout(() => next(i + 1), 260), x[i][0]);
    };
    next(0);
  };
  const sentence = (s, i) => {
    const p = parts(s);
    return (
      <span key={i} data-i={i} className={'s' + (on === i ? ' on' : '') + (open === i ? ' sv' : '')} role="button" tabIndex={0} onClick={() => one(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); one(i); } }}>
        {p.name && <span className="nm" lang="zh">{p.name}</span>}<span lang="zh"><Ruby z={p.z} p={p.p} words={words} /></span><span className="v">{s[2]}</span>
      </span>
    );
  };
  // HSK1–3: mỗi câu một dòng; HSK4 trở lên: đoạn văn liền (null trong x = xuống đoạn)
  const paras = x.reduce((a, s, i) => { if (s) a[a.length - 1].push(i); else a.push([]); return a; }, [[]]);
  const qs = reading.q || [], n = Object.keys(ans).length, ok = qs.filter((q, i) => ans[i] === q.a).length;
  const pick = (i, j) => {
    if (ans[i] !== undefined) return;
    const next = { ...ans, [i]: j }; setAns(next); baoCham(j === qs[i].a);
    if (Object.keys(next).length === qs.length && onScore) onScore(Math.round((qs.filter((q, k) => next[k] === q.a).length / qs.length) * 100));
  };
  return (
    <div className={'rd' + (st.py ? '' : ' nopy') + (st.vi ? ' vi' : '')}>
      <div className="rd-h"><h3 lang="zh">📖 {reading.t && reading.t[0]}</h3><span>{reading.t && reading.t[1]}</span></div>
      <div className="rd-b">
        <button type="button" className="pl" onClick={playAll}>{all ? '■ Dừng' : '▶ Nghe cả bài'}</button>
        <button type="button" onClick={() => set({ rate: RATES[(RATES.indexOf(st.rate) + 1) % RATES.length] })}>Tốc độ {st.rate}x</button>
        <button type="button" className={st.py ? 'on' : ''} aria-pressed={st.py} onClick={() => set({ py: !st.py })}>Pinyin</button>
        <button type="button" className={st.vi ? 'on' : ''} aria-pressed={st.vi} onClick={() => set({ vi: !st.vi })}>Dịch nghĩa</button>
      </div>
      <p className="rd-tip">Bấm vào một câu để nghe và xem nghĩa. Từ gạch chân vàng là từ mới của bài.</p>
      <div className={'rd-t ' + (level < 4 ? 'rw' : 'fl')} ref={box}>
        {level < 4 ? x.map((s, i) => s && sentence(s, i)) : paras.filter((a) => a.length).map((a, k) => <p key={k}>{a.map((i) => sentence(x[i], i))}</p>)}
      </div>
      {words.length > 0 && (
        <details open={level < 3}>
          <summary>📚 Từ mới có trong bài đọc ({words.length})</summary>
          <div className="rd-w">{words.map((w) => <button key={w.h} type="button" onClick={() => { stop(); speak(w.h, rate.current); }}><b lang="zh">{w.h}</b><i>{w.p}</i><span>{String(w.m || '').split(';')[0]}</span></button>)}</div>
        </details>
      )}
      {qs.length > 0 && (
        <div className="rd-q">
          <h4>✅ Trả lời câu hỏi</h4>
          {qs.map((q, i) => (
            <div key={i} className="rd-i">
              <div>{i + 1}. <span className="qz" lang="zh">{q.q}</span>{level < 5 && q.p && <span className="qp">{q.p}</span>}{q.v && <span className="qv">{q.v}</span>}</div>
              <div className="rd-o">{q.o.map((o, j) => (
                <button key={j} type="button" disabled={ans[i] !== undefined} className={ans[i] === undefined ? '' : j === q.a ? 'ok' : ans[i] === j ? 'no' : ''} onClick={() => pick(i, j)}>{'ABCD'[j]}. {o}{q.op && q.op[j] && <small>{q.op[j]}</small>}</button>
              ))}</div>
              {ans[i] !== undefined && <p className={'rd-g' + (ans[i] === q.a ? '' : ' b')}><b>{ans[i] === q.a ? 'Đúng rồi! ' : 'Chưa đúng. '}</b>{/^[\u4e00-\u9fff“"0-9]/.test(q.why) ? 'Trong bài: ' : ''}{q.why}</p>}
            </div>
          ))}
          <div className="rd-r" aria-live="polite">{n === qs.length && <>{ok === n ? '🎉 Tuyệt vời! ' : 'Kết quả: '}{ok}/{n} câu đúng <button type="button" onClick={() => setAns({})}>Làm lại</button></>}</div>
        </div>
      )}
    </div>
  );
}
