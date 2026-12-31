# Trang luyện tập (`public/luyen`)

Ôn tập, Pinyin, 214 bộ thủ, Luyện thi HSK, HSKK, Luyện gõ, Shadowing chạy bằng mã gốc của bản HTML, trong một khung riêng (`src/pages/LegacyView.jsx`).

1. Bung file HTML đóng gói thành thư mục nhiều file (`site/index.html`, `site/_blob`, `site/bt`, `site/img`…).
2. `python3 scripts/luyen/build.py site public/luyen`

Lệnh trên bỏ nội dung trả phí của khoá học (ngữ pháp, chữ luyện viết, bài đọc, link video) khỏi file công khai; phần đó nằm trong database.
Nội dung bài học, tài liệu, lộ trình của bản HTML mới: `scripts/noi-dung/tao-goi.mjs` tạo `nhap-cms/noi-dung-moi.json` (không đưa lên GitHub), rồi vào CMS › Sao lưu › “Nhập bổ sung”.

File nghe đề thi vẫn nằm ở `public/legacy/audio*`.
