// Nhập bổ sung nội dung vào database mà KHÔNG xoá gì và KHÔNG đè phần admin đã sửa trong CMS.
// File: { type: 'mot-bo-sung', documents, stages, lessons } — mỗi trường thay đổi ghi { from, to }:
//   from = mã băm của giá trị gốc. Chỉ ghi khi giá trị đang có còn đúng bản gốc (hoặc đang trống);
//   đã khác bản gốc nghĩa là admin đã sửa → giữ nguyên và báo lại.
const canon = (v) => (Array.isArray(v) ? '[' + v.map(canon).join(',') + ']'
  : v && typeof v === 'object' ? '{' + Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}'
    : JSON.stringify(v === undefined ? null : v));
/** Mã băm không phụ thuộc thứ tự khoá (Postgres jsonb đổi thứ tự khoá) */
export function hashOf(v) {
  let a = 2166136261, b = 5381;
  for (const c of canon(v)) { const k = c.codePointAt(0); a = Math.imul(a ^ k, 16777619); b = Math.imul(b, 33) ^ k; }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
const empty = (v) => v == null || v === '' || (Array.isArray(v) && !v.length);
const norm = (s) => String(s || '').trim().replace(/\s+/g, ' ').toLowerCase();
const driveId = (u) => (/\/(?:d|folders)\/([\w-]{15,})/.exec(u || '') || [])[1] || '';

/** Áp { trường: { from, to } } vào một mục → { next, changed: [trường], kept: [trường] } */
export function applySet(cur, set, force = false) {
  const next = { ...cur }, changed = [], kept = [];
  for (const [k, { from, to }] of Object.entries(set || {})) {
    if (hashOf(cur[k]) === hashOf(to)) continue;
    if (empty(cur[k]) || force || (from && hashOf(cur[k]) === from)) { next[k] = to; changed.push(k); } else kept.push(k);
  }
  return { next, changed, kept };
}

/** So file với dữ liệu hiện có, chưa ghi gì */
export async function planPatch(store, file, force = false) {
  if (!file || file.type !== 'mot-bo-sung') throw new Error('File không phải gói nội dung bổ sung.');
  const content = await store.getContent();
  const plan = { documents: [], stages: [], lessons: [], added: { documents: 0, lessons: 0 }, kept: [] };
  for (const p of file.documents || []) {
    const id = driveId(p.url);
    const cur = content.documents.find((d) => norm(d.name) === norm(p.name)) || (id && content.documents.find((d) => driveId(d.url) === id));
    if (!cur) { if (p.add) { plan.documents.push(p.add); plan.added.documents++; } continue; }
    const r = applySet(cur, p.set, force);
    if (r.changed.length) plan.documents.push(r.next);
    if (r.kept.length) plan.kept.push(cur.name + ': ' + r.kept.join(', '));
  }
  for (const p of file.stages || []) {
    const cur = content.stages.find((s) => s.id === p.id);
    if (!cur) continue;
    const r = applySet(cur, p.set, force);
    if (r.changed.length) plan.stages.push({ id: p.id, fields: Object.fromEntries(r.changed.map((k) => [k, r.next[k]])) });
    if (r.kept.length) plan.kept.push('Chặng ' + cur.title + ': ' + r.kept.join(', '));
  }
  const levels = [...new Set((file.lessons || []).map((l) => l.level))];
  for (const lv of levels) {
    const have = new Map((await store.listLessons(lv)).map((l) => [l.id, l]));
    for (const p of file.lessons.filter((l) => l.level === lv)) {
      const cur = have.get(p.id);
      const r = applySet(cur || { id: p.id, level: p.level, n: p.n, ...p.make }, p.set, force);
      if (r.changed.length) { plan.lessons.push(r.next); if (!cur) plan.added.lessons++; }
      if (r.kept.length) plan.kept.push('Bài ' + p.id + ': ' + r.kept.join(', '));
    }
  }
  return plan;
}

export async function runPatch(store, plan, onStep = () => {}) {
  const total = plan.documents.length + plan.stages.length + plan.lessons.length;
  let done = 0;
  for (let i = 0; i < plan.lessons.length; i += 15) {
    const part = plan.lessons.slice(i, i + 15);
    await store.importLessons(part); onStep(done += part.length, total);
  }
  // đọc lại chặng sau khi nhập bài: importLessons cũng cập nhật danh sách bài của chặng
  const { stages } = await store.getContent();
  for (const p of plan.stages) { const cur = stages.find((s) => s.id === p.id); if (cur) await store.saveStage({ ...cur, ...p.fields }); onStep(++done, total); }
  for (const d of plan.documents) { await store.saveDocument(d); onStep(++done, total); }
  return total;
}
