// Tạo gói nội dung bổ sung (nhap-cms/noi-dung-moi.json) từ dữ liệu trích của bản HTML mới.
// Dùng: node scripts/noi-dung/tao-goi.mjs <dump.json> <thư mục data/lessons> <seed.json> <file ra>
// File ra chứa bài học của học viên → thư mục nhap-cms/ nằm trong .gitignore, KHÔNG đưa lên GitHub. Nhập ở CMS › Sao lưu.
import fs from 'node:fs';
import { hashOf } from '../../src/services/patch.js';
const [, , dumpF, oldDir, seedF, out] = process.argv;
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const D = J(dumpF), S = J(seedF);
const blank = (v) => v == null || v === '' || (Array.isArray(v) && !v.length);
const diff = (o, n) => Object.fromEntries(Object.keys(n).filter((k) => !blank(n[k]) && hashOf(o && o[k]) !== hashOf(n[k])).map((k) => [k, { from: o && !blank(o[k]) ? hashOf(o[k]) : '', to: n[k] }]));

const normQuiz = (q) => {
  if (q.k === 'c') return { type: 'choice', q: q.q, o: q.o, a: q.a, why: q.w || '' };
  if (q.k === 'o') return { type: 'order', q: q.q, w: q.w, h: q.h || '' };
  if (q.s && q.a) return { type: 'choice', q: q.s, o: [q.a[0], ...(q.d || [])], a: 0, why: '' };
  return null;
};
const ex3 = (x) => (x.length === 3 ? x : [x[0], '', x[1]]);
const normG = (g) => (g.rule !== undefined || g.ex ? { t: g.t, e: g.e || '', rule: g.rule || '', note: g.note || '', ex: (g.ex || []).map(ex3), tip: g.tip || '' }
  : { t: g.t, e: '', rule: '', note: g.r || '', ex: (g.x || []).map(ex3), tip: '' });
const GR = [null, D.GMD, D.GMD2, D.GMD3, D.G4D, D.G5D, D.G6D];
const reading = (b) => b && { t: b.t, x: b.x.map((x) => x || null), q: b.q.map((q) => ({ q: q[0], p: q[1] || '', v: q[2] || '', o: q[3], a: q[4], why: q[5] || '', op: q[6] || [] })) };

const lessons = [];
for (let lv = 1; lv <= 6; lv++) {
  const old = new Map(J(oldDir + '/' + lv + '.json').map((l) => [l.id, l]));
  D.ST[lv + 1].lessons.forEach(([title, vi], i) => {
    const n = i + 1, id = lv + '-' + n, G = GR[lv][n] || {};
    const vocab = (D['VCW' + lv][n] || []).map((w) => ({ h: w.h, p: w.p, t: w.t || '', m: w.m || '', e: w.e || [] }));
    const grammar = (G.g || []).map(normG), quiz = (G.q || []).map(normQuiz).filter(Boolean);
    let speak = grammar.flatMap((g) => g.ex).filter((x) => x[1]).slice(0, 8);
    if (speak.length < 4) speak = speak.concat(vocab.flatMap((w) => w.e).filter((x) => x[1]).slice(0, 8 - speak.length));
    const ids = D.LGV[lv][n] || [];
    const videos = ids.map((v, k) => ({ title: ids.length > 1 ? 'Phần ' + (k + 1) : 'Video bài giảng', url: 'https://youtu.be/' + v }));
    // video và quyền Miễn phí do admin quản lý trong CMS: chỉ dùng khi bài chưa có trong database
    const set = diff(old.get(id), { title, vi, vocab, write: D['WLS' + lv][n] || '', grammar, quiz, speak, reading: reading(D.BD[lv][id]) });
    if (Object.keys(set).length) lessons.push({ id, level: lv, n, make: { title, vi, free: n === 1, videos, vocab, grammar, quiz, speak, write: D['WLS' + lv][n] || '' }, set });
  });
}

const sec = (x) => (x || []).map((a) => ({ title: a.t, color: a.c, items: a.l, note: a.n || '' }));
const COVER = { 2: 'assets/cover-hsk1.jpg', 3: 'assets/cover-hsk2.jpg', 4: 'assets/cover-hsk3.jpg', 5: 'hsk/b4.jpg', 6: 'hsk/b5.jpg', 7: 'hsk/b6.jpg' };
const stage = (s, i, isNew) => ({ title: s.t, badge: s.b, desc: s.d, info: s.info || [], sections: sec(s.it), ribbon: s.rib || '', cover: isNew && COVER[i] ? COVER[i] : s.cover || '' });
const stages = D.ST.map((s, i) => {
  const set = diff(stage(S.ST[i], i), stage(s, i, true));
  if (i === 1) { // danh sách bài của Nhập môn lấy từ tên các buổi
    const ls = (x) => sec(x.it).flatMap((g) => g.items.map((r) => [r[1] || r[0], r[0] || '']));
    set.lessons = { from: hashOf(ls(S.ST[1])), to: ls(s) };
  }
  return { id: 'stage_' + (i + 1), set };
}).filter((s) => Object.keys(s.set).length);

const FMT = { AUDIO: 'AUDIO', VIDEO: 'VIDEO', FONT: 'FONT' };
const now = Date.now();
const documents = D.DOCS.map((d, i) => {
  const a = D.ARTS[i], old = S.DOCS.find((o) => o.n === d.n);
  const cover = d.i ? d.i : '';
  const set = { ...(cover ? { cover: { from: '', to: cover } } : {}), ...(FMT[d.f] ? { format: { from: hashOf(old ? old.f : d.f === 'FONT' ? 'DOCX' : 'PDF'), to: d.f } } : {}) };
  const add = { name: d.n, format: d.f, url: d.u, baseDownloads: D.DL[i] || 0, downloads: 0, art: { kind: a[0], l1: a[1], l2: a[2], ch: a[3], color: a[4] }, published: true, createdAt: now - i * 60000, ...(cover ? { cover } : {}) };
  return { name: d.n, url: d.u, add, set };
});
const pack = { type: 'mot-bo-sung', version: 1, name: 'Nội dung theo bản HTML 30/12/2026', documents, stages, lessons };
fs.writeFileSync(out, JSON.stringify(pack));
const cnt = {}; lessons.forEach((l) => Object.keys(l.set).forEach((k) => { cnt[k] = (cnt[k] || 0) + 1; }));
console.log(documents.length, 'tài liệu ·', stages.map((s) => s.id + ':' + Object.keys(s.set)).join(' '), '·', lessons.length, 'bài', cnt, Math.round(fs.statSync(out).size / 1024) + 'KB');
