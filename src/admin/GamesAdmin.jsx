// CMS › Game nghe: cấu hình game “Mọt chạy đường nghe” (Ôn tập › Phần 5).
// Lưu trong Cài đặt chung (settings.gameListen) nên ai cũng đọc được, chỉ Quản trị sửa được. File mp3 tải lên bucket công khai "media".
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { rid } from '../services/model.js';
import { Field } from './ui.jsx';
import { MediaInput } from './TestEditor.jsx';

export const DEFAULT_GAME = { perRun: 12, builtin: {}, packs: [] };
const blankItem = () => ({ id: rid('gi'), audio: '', start: '', end: '', text: '', pinyin: '', vi: '', q: '', o: ['', '', ''], py: ['', '', ''], a: 0, n: '' });
const blankPack = () => ({ id: rid('gp'), title: '', desc: '', on: true, items: [blankItem()] });
const move = (arr, i, d) => { const a = arr.slice(); const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; };
const isTF = (it) => it.o.length === 2;

/** Gọn lại trước khi lưu: bỏ ô trống, đổi số */
function clean(it) {
  const num = (v) => (v === '' || v == null || isNaN(+v) ? undefined : +v);
  const o = it.o.map((x) => String(x || '').trim());
  const py = (it.py || []).slice(0, o.length).map((x) => String(x || '').trim());
  const out = { id: it.id, o, a: Math.min(+it.a || 0, o.length - 1) };
  if (py.some(Boolean)) out.py = py;
  for (const k of ['audio', 'text', 'pinyin', 'vi', 'q', 'n']) { const v = String(it[k] || '').trim(); if (v) out[k] = v; }
  const st = num(it.start), en = num(it.end);
  if (st !== undefined) out.start = st;
  if (en !== undefined) out.end = en;
  return out;
}
function problems(p) {
  const bad = [];
  p.items.forEach((it, i) => {
    if (!String(it.audio || '').trim() && !String(it.text || '').trim()) bad.push(`câu ${i + 1}: chưa có file nghe hoặc câu chữ`);
    if (it.o.some((x) => !String(x || '').trim())) bad.push(`câu ${i + 1}: còn đáp án trống`);
  });
  return bad;
}

function ItemEditor({ it, n, onChange, onRemove, onMove }) {
  const set = (patch) => onChange({ ...it, ...patch });
  const setOpt = (k, i, v) => set({ [k]: it[k].map((x, j) => (j === i ? v : x)) });
  const tf = isTF(it);
  const toggleTF = () => set(tf ? { o: ['', '', ''], py: ['', '', ''], a: 0, q: '' } : { o: ['Đúng', 'Sai'], py: ['', ''], a: 0 });
  return (
    <div className="q-edit">
      <div className="q-head">
        <b>Câu {n}</b>
        <label className="pill-s"><input type="checkbox" checked={tf} onChange={toggleTF} /> Câu Đúng/Sai</label>
        <span className="acts">
          <button type="button" className="btn-s small" onClick={() => onMove(-1)} aria-label="Lên">↑</button>
          <button type="button" className="btn-s small" onClick={() => onMove(1)} aria-label="Xuống">↓</button>
          <button type="button" className="btn-d small" onClick={onRemove}>Xoá</button>
        </span>
      </div>
      <Field label="File nghe (mp3)" hint="Tải lên, hoặc dán link / đường dẫn trong web (VD games/nghe/audio/01.mp3). Bỏ trống thì giọng trình duyệt đọc “Câu tiếng Trung” bên dưới.">
        <MediaInput kind="audio" folder="game-nghe" value={it.audio} onChange={(v) => set({ audio: v })} />
      </Field>
      <div className="grid3">
        <Field label="Phát từ giây" hint="Bỏ trống = từ đầu"><input type="number" min="0" step="0.1" value={it.start} onChange={(e) => set({ start: e.target.value })} /></Field>
        <Field label="Dừng ở giây" hint="Bỏ trống = hết file"><input type="number" min="0" step="0.1" value={it.end} onChange={(e) => set({ end: e.target.value })} /></Field>
        {tf && <Field label="Câu cần chọn Đúng/Sai" hint="Luôn hiện trên màn hình khi nghe"><input value={it.q} onChange={(e) => set({ q: e.target.value })} placeholder="VD: 他明天去北京。" /></Field>}
      </div>
      <div className="grid3">
        <Field label="Câu tiếng Trung (tuỳ chọn)" hint="Hiện ở thẻ giải thích khi chọn sai"><input value={it.text} onChange={(e) => set({ text: e.target.value })} placeholder="你去哪儿？" /></Field>
        <Field label="Pinyin"><input value={it.pinyin} onChange={(e) => set({ pinyin: e.target.value })} placeholder="Nǐ qù nǎr?" /></Field>
        <Field label="Nghĩa"><input value={it.vi} onChange={(e) => set({ vi: e.target.value })} placeholder="Bạn đi đâu?" /></Field>
      </div>
      <div>
        <small className="muted">Đáp án trên biển (chấm tròn = đáp án đúng){tf ? '' : '. Nên ngắn, tối đa khoảng 6 chữ Hán.'}</small>
        <div className="q-opts">
          {it.o.map((x, i) => (
            <div key={i} className={'q-opt' + (+it.a === i ? ' on' : '')}>
              <input type="radio" name={'a-' + it.id} checked={+it.a === i} onChange={() => set({ a: i })} aria-label={'Đáp án đúng là ' + (i + 1)} />
              <span>{'ABC'[i]}</span>
              {tf ? <b>{x}</b> : <>
                <input value={x} onChange={(e) => setOpt('o', i, e.target.value)} placeholder="Đáp án" />
                <input value={(it.py || [])[i] || ''} onChange={(e) => setOpt('py', i, e.target.value)} placeholder="pinyin" />
              </>}
            </div>
          ))}
        </div>
      </div>
      <Field label="Giải thích khi chọn sai (tuỳ chọn)"><input value={it.n} onChange={(e) => set({ n: e.target.value })} placeholder="VD: 哪儿 hỏi địa điểm → trả lời bằng nơi chốn." /></Field>
    </div>
  );
}

function PackEditor({ p, onChange }) {
  const { toast } = useApp();
  const set = (patch) => onChange({ ...p, ...patch });
  const setItem = (i, v) => set({ items: p.items.map((x, j) => (j === i ? v : x)) });
  const importJSON = async (f) => {
    if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      const list = (Array.isArray(d) ? d : d.items || []).map((x) => ({ ...blankItem(), ...x, id: rid('gi'), o: (x.o || []).map(String), py: (x.py || []).map(String), start: x.start ?? '', end: x.end ?? '' })).filter((x) => x.o.length >= 2 && x.o.length <= 3);
      if (!list.length) throw new Error('Không thấy câu hợp lệ (cần trường o có 2–3 đáp án).');
      set({ items: [...p.items.filter((x) => x.audio || x.text || x.o.some(Boolean)), ...list], title: p.title || d.title || '' });
      toast('Đã thêm ' + list.length + ' câu. Nhớ bấm Lưu thay đổi.');
    } catch (e) { toast('File JSON lỗi: ' + e.message, 'err'); }
  };
  return (
    <div className="sec-edit">
      <div className="grid2">
        <Field label="Tên bộ câu"><input value={p.title} onChange={(e) => set({ title: e.target.value })} placeholder="VD: HSK1 · Bài 1" /></Field>
        <Field label="Mô tả ngắn"><input value={p.desc} onChange={(e) => set({ desc: e.target.value })} placeholder="VD: 15 câu nghe hội thoại bài 1" /></Field>
      </div>
      {p.items.map((it, i) => (
        <ItemEditor key={it.id} it={it} n={i + 1} onChange={(v) => setItem(i, v)} onRemove={() => set({ items: p.items.filter((_, j) => j !== i) })} onMove={(d) => set({ items: move(p.items, i, d) })} />
      ))}
      <div className="row-btns">
        <button type="button" className="btn-s" onClick={() => set({ items: [...p.items, blankItem()] })}>＋ Thêm câu</button>
        <label className="btn-s">Nhập từ file .json<input type="file" accept=".json,application/json" hidden onChange={(e) => { importJSON(e.target.files[0]); e.target.value = ''; }} /></label>
      </div>
    </div>
  );
}

export default function GamesAdmin() {
  const { content, store, run, toast, ask } = useApp();
  const [g, setG] = useState(() => {
    const x = structuredClone({ ...DEFAULT_GAME, ...(content.settings.gameListen || {}) });
    x.packs = (x.packs || []).map((p) => ({ ...p, items: (p.items || []).map((it) => ({ ...blankItem(), ...it, py: it.py || it.o.map(() => ''), start: it.start ?? '', end: it.end ?? '' })) }));
    return x;
  });
  const [open, setOpen] = useState(null);
  const [builtins, setBuiltins] = useState([]);
  useEffect(() => { fetch('games/nghe/index.json', { cache: 'no-cache' }).then((r) => r.json()).then((d) => setBuiltins(d.packs || []), () => setBuiltins([])); }, []);

  const setPack = (i, v) => setG({ ...g, packs: g.packs.map((x, j) => (j === i ? v : x)) });
  const bOn = (b) => (g.builtin && b.id in g.builtin ? !!g.builtin[b.id] : b.on !== false);
  const save = () => {
    const bad = g.packs.filter((p) => p.on).flatMap((p) => problems(p).map((m) => (p.title || 'Bộ chưa đặt tên') + ' – ' + m));
    if (g.packs.some((p) => !p.title.trim())) return toast('Bộ câu nào cũng cần có tên.', 'err');
    if (bad.length) return toast('Còn ' + bad.length + ' chỗ cần sửa: ' + bad.slice(0, 2).join('; ') + (bad.length > 2 ? '…' : ''), 'err');
    const out = { perRun: Math.max(3, Math.min(50, parseInt(g.perRun, 10) || 12)), builtin: g.builtin || {}, packs: g.packs.map((p) => ({ id: p.id, title: p.title.trim(), desc: (p.desc || '').trim(), on: !!p.on, items: p.items.map(clean) })) };
    return run(() => store.saveSettings({ ...content.settings, gameListen: out }), 'Đã lưu cấu hình game.');
  };

  return (
    <>
      <div className="adm-top"><h1 className="adm-h">Game nghe</h1><button type="button" className="btn-p" onClick={save}>Lưu thay đổi</button></div>
      <p className="muted">Cấu hình game <b>Mọt chạy đường nghe</b> (Ôn tập › Phần 5 · <a href="#/tro-choi-nghe" target="_blank" rel="noreferrer">mở game</a>). Mỗi câu: một file nghe + 2–3 đáp án trên biển, người chơi rẽ vào làn có đáp án đúng. Bấm <b>Lưu thay đổi</b> là người chơi thấy ngay.</p>

      <div className="card form">
        <div className="grid3">
          <Field label="Số câu mỗi lượt chơi" hint="Lấy ngẫu nhiên trong bộ, 3–50"><input type="number" min="3" max="50" value={g.perRun} onChange={(e) => setG({ ...g, perRun: e.target.value })} /></Field>
        </div>
        <h3>Bộ câu có sẵn trong web</h3>
        {!builtins.length && <p className="muted">Không đọc được danh sách bộ có sẵn.</p>}
        {builtins.map((b) => (
          <label key={b.id} style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '8px 0', fontSize: 15 }}>
            <input type="checkbox" checked={bOn(b)} onChange={(e) => setG({ ...g, builtin: { ...(g.builtin || {}), [b.id]: e.target.checked } })} />
            <span><b>{b.title}</b> <small className="muted">{b.desc}</small></span>
          </label>
        ))}
      </div>

      <div className="adm-top" style={{ marginTop: 18 }}><h2 className="adm-h" style={{ fontSize: 20 }}>Bộ câu của Mọt</h2><button type="button" className="btn-s" onClick={() => { setG({ ...g, packs: [...g.packs, blankPack()] }); setOpen(g.packs.length); }}>＋ Thêm bộ câu</button></div>
      {!g.packs.length && <p className="muted">Chưa có bộ câu nào. Bấm “＋ Thêm bộ câu”, tải file mp3 lên cho từng câu rồi chọn đáp án đúng.</p>}
      {g.packs.map((p, i) => (
        <div key={p.id} className="card form" style={{ marginTop: 12 }}>
          <div className="q-head">
            <b className="grow">{p.title || 'Bộ chưa đặt tên'}</b>
            <small className="muted">{p.items.length} câu{problems(p).length ? ' · còn ' + problems(p).length + ' chỗ cần sửa' : ''}</small>
            <label className="pill-s"><input type="checkbox" checked={!!p.on} onChange={(e) => setPack(i, { ...p, on: e.target.checked })} /> Hiện trong game</label>
            <span className="acts">
              <button type="button" className="btn-s small" onClick={() => setG({ ...g, packs: move(g.packs, i, -1) })} aria-label="Lên">↑</button>
              <button type="button" className="btn-s small" onClick={() => setG({ ...g, packs: move(g.packs, i, 1) })} aria-label="Xuống">↓</button>
              <button type="button" className="btn-s small" onClick={() => setOpen(open === i ? null : i)}>{open === i ? 'Thu gọn' : 'Sửa câu'}</button>
              <button type="button" className="btn-d small" onClick={async () => { if (await ask({ title: 'Xoá bộ câu', message: 'Xoá bộ “' + (p.title || 'chưa đặt tên') + '”? Bấm Lưu thay đổi thì mới xoá hẳn.', danger: true, ok: 'Xoá' })) { setG((x) => ({ ...x, packs: x.packs.filter((q) => q.id !== p.id) })); setOpen(null); } }}>Xoá</button>
            </span>
          </div>
          {open === i && <PackEditor p={p} onChange={(v) => setPack(i, v)} />}
        </div>
      ))}
      <p className="muted" style={{ marginTop: 14 }}>Mẹo: file mp3 nên ngắn (dưới 20 giây) và nhẹ (dưới 300 KB, mono 64 kbps). File dài đọc 2 lần thì điền “Dừng ở giây” để chỉ phát lần đầu.</p>
    </>
  );
}
