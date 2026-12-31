import { useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { planPatch, runPatch } from '../services/patch.js';

function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Nhập bổ sung: thêm / cập nhật nội dung mới, không xoá, không đè phần admin đã sửa */
function PatchCard() {
  const { store, reload, toast } = useApp();
  const [file, setFile] = useState(null);
  const [plan, setPlan] = useState(null);
  const [force, setForce] = useState(false);
  const [busy, setBusy] = useState('');
  const check = async (j, f = force) => {
    setBusy('Đang so với dữ liệu hiện có…'); setPlan(null);
    try { setPlan(await planPatch(store, j, f)); setFile(j); } catch (e) { toast(e.message, 'err'); } finally { setBusy(''); }
  };
  const pick = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { await check(JSON.parse(await f.text())); } catch { toast('File không phải JSON hợp lệ.', 'err'); } };
  const backup = async () => {
    const c = await store.exportContent(), lv = [...new Set(plan.lessons.map((l) => l.level))], lessons = [];
    for (const n of lv) lessons.push(...await store.listLessons(n));
    const d = new Date().toISOString().slice(0, 10);
    download('truoc-khi-nhap-' + d + '-noi-dung.json', JSON.stringify(c));
    if (lessons.length) download('truoc-khi-nhap-' + d + '-bai-hoc.json', JSON.stringify(lessons));
  };
  const go = async () => {
    try {
      setBusy('Đang tải bản sao lưu…'); await backup();
      const n = await runPatch(store, plan, (a, b) => setBusy('Đang ghi ' + a + '/' + b + '…'));
      await reload(); toast('Đã nhập ' + n + ' mục.'); setPlan(null); setFile(null);
    } catch (e) { toast('Dừng giữa chừng: ' + e.message + ' Bạn chọn lại file để nhập tiếp phần còn thiếu.', 'err'); setPlan(null); } finally { setBusy(''); }
  };
  const n = plan ? plan.documents.length + plan.stages.length + plan.lessons.length : 0;
  return (
    <section className="card">
      <h2>➕ Nhập bổ sung</h2>
      <p>Thêm và cập nhật nội dung từ gói <code>noi-dung-moi.json</code>. Không xoá gì; phần bạn đã sửa trong CMS được giữ nguyên. Link video và nhãn Miễn phí của bài học không bị đổi.</p>
      {!plan && <label className="btn-s">Chọn file…<input type="file" accept="application/json,.json" hidden disabled={!!busy} onChange={pick} /></label>}
      {plan && (
        <>
          <p><b>{file.name}</b></p>
          <ul>
            <li>Tài liệu: {plan.documents.length} mục (thêm mới {plan.added.documents})</li>
            <li>Chặng lộ trình: cập nhật {plan.stages.length}</li>
            <li>Bài học: {plan.lessons.length} bài (thêm mới {plan.added.lessons})</li>
          </ul>
          {plan.kept.length > 0 && <details><summary>Giữ bản bạn đã sửa: {plan.kept.length} mục</summary><ul>{plan.kept.map((k) => <li key={k}>{k}</li>)}</ul></details>}
          <label className="chk"><input type="checkbox" checked={force} disabled={!!busy} onChange={(e) => { setForce(e.target.checked); check(file, e.target.checked); }} /> Đè cả phần mình đã sửa</label>
          <p className="muted">Bấm nhập: máy tải 2 file sao lưu trước rồi mới ghi vào dữ liệu đang chạy.</p>
          <div className="row-btns"><button type="button" className="btn-p" disabled={!!busy || !n} onClick={go}>{n ? 'Sao lưu & nhập ' + n + ' mục' : 'Không có gì mới'}</button><button type="button" className="btn-s" disabled={!!busy} onClick={() => setPlan(null)}>Huỷ</button></div>
        </>
      )}
      {busy && <p className="muted" role="status">{busy}</p>}
    </section>
  );
}

export default function BackupAdmin() {
  const { store, run, toast, ask } = useApp();
  const file = useRef(null);
  const exp = () => run(async () => { const j = await store.exportContent(); download('content.json', JSON.stringify(j, null, 1)); }, 'Đã tải content.json.');
  const imp = async (f) => {
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (!(await ask({ title: 'Nhập dữ liệu', message: 'File này sẽ thay toàn bộ tài liệu, lộ trình và cài đặt hiện tại.', danger: true, ok: 'Nhập' }))) return;
      await run(() => store.importContent(j), 'Đã nhập dữ liệu.');
    } catch (e) { if (e instanceof SyntaxError) toast('File không phải JSON hợp lệ.', 'err'); }
    finally { if (file.current) file.current.value = ''; }
  };
  const reset = async () => (await ask({ title: 'Khôi phục nội dung gốc', message: 'Đưa về 40 tài liệu và 9 chặng ban đầu. Mọi chỉnh sửa sẽ mất.', danger: true, ok: 'Khôi phục' })) && run(() => store.resetContent(), 'Đã khôi phục nội dung gốc.');
  return (
    <>
      <h1 className="adm-h">Sao lưu &amp; xuất bản</h1>
      <div className="adm-cols">
        <PatchCard />
        <section className="card">
          <h2>💾 Tải bản sao lưu</h2>
          <p>Tải toàn bộ nội dung (tài liệu, lộ trình, cài đặt) thành file <code>content.json</code>. Tài khoản người dùng không nằm trong file.</p>
          {store.kind === 'local' && <p className="muted">Xuất bản cho mọi người: chép file vào thư mục <code>public/</code> rồi build &amp; deploy lại. Trình duyệt của khách sẽ tự dùng bản mới hơn.</p>}
          <button type="button" className="btn-p" onClick={exp}>Tải content.json</button>
        </section>
        <section className="card">
          <h2>📥 Nhập từ file</h2>
          <p>Khôi phục từ một file <code>content.json</code> đã tải trước đó.</p>
          <input ref={file} type="file" accept="application/json,.json" onChange={(e) => imp(e.target.files[0])} />
        </section>
        <section className="card danger">
          <h2>♻️ Khôi phục nội dung gốc</h2>
          <p>Đưa tài liệu, lộ trình và cài đặt về như bản HTML ban đầu.</p>
          <button type="button" className="btn-d" onClick={reset}>Khôi phục</button>
        </section>
      </div>
    </>
  );
}
