import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cpSync, existsSync, readFileSync } from 'node:fs';

// Cloudflare Pages: nhánh khác "main" (bản xem trước) chạy chế độ lưu trên trình duyệt với dữ liệu mẫu,
// để thử tính năng mới mà KHÔNG đụng vào database thật. Chỉ nhánh main dùng Supabase.
const branch = process.env.CF_PAGES_BRANCH;
const preview = !!branch && branch !== 'main';
if (preview) process.env.VITE_BACKEND = 'local';

// bản xem trước cần kèm dữ liệu bài học (bản thật thì admin nhập vào CMS, không để công khai)
const copyLessons = () => ({
  name: 'copy-lessons',
  closeBundle() { if (preview && existsSync('data/lessons')) cpSync('data/lessons', 'dist/data/lessons', { recursive: true }); },
});

// Bản local (npm run dev): sổ phiên đăng nhập dùng chung cho mọi trình duyệt mở cùng máy chủ dev, để thử
// "mỗi tài khoản 1 thiết bị" (src/services/localAdapter.js › checkSession). POST {email, sid} = đăng ký phiên
// mới nhất, POST {email} = hỏi phiên mới nhất. Chỉ nằm trong bộ nhớ, tắt máy chủ là mất.
const devSessions = () => {
  const latest = new Map();
  return {
    name: 'mot-dev-sessions',
    configureServer(server) {
      server.middlewares.use('/__mot/session', (req, res) => {
        if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }
        let raw = '';
        req.on('data', (c) => { raw += c; });
        req.on('end', () => {
          let b = {}; try { b = JSON.parse(raw || '{}'); } catch { /* */ }
          const email = String(b.email || '').toLowerCase().trim();
          if (email && b.sid) latest.set(email, String(b.sid));
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ sid: latest.get(email) || null }));
        });
      });
    },
  };
};

// Cấu hình + đáp án cho bản chạy thử trên máy (nhap-cms/, không có trên GitHub; thiếu thì dùng bản mẫu trong data/).
// Bản web thật (VITE_BACKEND=supabase) luôn nhận gói rỗng: mọi thứ này chỉ nằm ở máy chủ.
const cauHinhThu = () => {
  let that = false; const doc = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : 'null');
  return {
    name: 'mot-cau-hinh',
    configResolved(c) { that = (process.env.VITE_BACKEND || c.env.VITE_BACKEND) === 'supabase'; },
    resolveId: (id) => (id === 'virtual:mot-cau-hinh' ? '\0' + id : null),
    load(id) { return id !== '\0virtual:mot-cau-hinh' ? null : that ? 'export const nongTrai = null, xepBac = null, deTap = null;' : `export const nongTrai = ${existsSync('nhap-cms/nong-trai.json') ? doc('nhap-cms/nong-trai.json') : doc('data/nong-trai-mau.json')}, xepBac = ${doc('nhap-cms/xep-bac.json')}, deTap = ${doc('nhap-cms/de-tap.json')};`; },
  };
};

// base './' để chạy được trên GitHub Pages / thư mục con
export default defineConfig({ plugins: [react(), copyLessons(), devSessions(), cauHinhThu()], base: './' });
