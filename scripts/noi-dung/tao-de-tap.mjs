// Gom câu tự soạn (nhap-cms/de-soan-1.txt … 6.txt) thành kho đề cho thú cưng. Không dùng đề HSK.
// Mỗi dòng: bài|np hoặc doc|câu tiếng Trung|câu hỏi (trống = điền từ)|đúng/sai/sai/sai|giải thích
// Dùng: node scripts/noi-dung/tao-de-tap.mjs → nhap-cms/de-tap.json và nhap-cms/012_de-tap.sql (không đưa lên GitHub)
import { readFileSync, writeFileSync } from 'node:fs';
const kho = {}, loi = [];
for (let cap = 1; cap <= 6; cap++) {
  kho[cap] = readFileSync(`nhap-cms/de-soan-${cap}.txt`, 'utf8').trim().split('\n').map((d, i) => {
    const p = d.split('|'), [b, k, de, hoi, c, v] = p, chon = (c || '').split('/'), cho = `HSK${cap} dòng ${i + 1}`;
    if (p.length !== 6 || chon.length !== 4 || new Set(chon).size !== 4 || !v || !+b || !['np', 'doc'].includes(k)) loi.push(cho + ': sai mẫu'); if (k === 'np' && !de.includes('＿＿')) loi.push(cho + ': thiếu chỗ trống'); if (de.length > 40) loi.push(cho + ': câu dài ' + de.length);
    return { id: 's' + cap + '-' + (i + 1), b: +b, k, hoi: hoi || 'Chọn từ điền vào chỗ trống', de, chon, v };
  });
  const bai = JSON.parse(readFileSync(`data/lessons/${cap}.json`, 'utf8')).map((l) => l.n); for (const n of bai) if (!kho[cap].some((q) => q.b === n)) loi.push(`HSK${cap} bài ${n}: chưa có câu`);
  console.log(`HSK${cap}:`, kho[cap].length, 'câu,', bai.length, 'bài');
}
if (loi.length) { console.error(loi.join('\n')); process.exit(1); }
writeFileSync('nhap-cms/de-tap.json', JSON.stringify(kho));
writeFileSync('nhap-cms/012_de-tap.sql', `-- Kho đề tự soạn, KHÔNG đưa lên GitHub. Chạy sau docs/migrations/012_de-tap.sql\ninsert into public.private_data (key, data) values ('de_tap', $mot$${JSON.stringify(kho)}$mot$::jsonb)\non conflict (key) do update set data = excluded.data, updated_at = now();\nupdate public.private_data set data = jsonb_set(data, '{cau_tap}', '5') where key = 'nong_trai';\n`);
