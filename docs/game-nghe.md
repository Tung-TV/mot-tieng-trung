# Bộ câu cho game «Mọt chạy đường nghe»

Game đọc các bộ câu trong thư mục này. Mỗi lượt chơi lấy ngẫu nhiên `perRun` câu (mặc định 12) trong bộ người chơi chọn.

## 1. Danh sách bộ câu: `index.json`

```json
{
 "perRun": 12,
 "packs": [
  { "id": "hsk1", "file": "hsk1.json", "title": "HSK1 · file nghe thật", "desc": "60 câu nghe HSK1" }
 ]
}
```

- `id`: mã bộ, viết liền không dấu, không trùng. Kỷ lục điểm lưu theo mã này.
- `file`: tên file JSON của bộ, nằm cùng thư mục.
- Bộ đứng đầu danh sách là bộ được chọn sẵn.

## 2. Một bộ câu: ví dụ `bai-1.json`

```json
{
 "title": "HSK1 · Bài 1",
 "items": [
  { "audio": "games/nghe/audio/bai-1/01.mp3", "o": ["开车", "坐飞机", "坐火车"], "py": ["kāi chē", "zuò fēijī", "zuò huǒchē"], "a": 1 },
  { "audio": "games/nghe/audio/bai-1/02.mp3", "start": 0.5, "end": 9.2, "text": "你去哪儿？", "pinyin": "Nǐ qù nǎr?", "vi": "Bạn đi đâu?", "o": ["去学校", "去年", "很冷"], "a": 0, "n": "哪儿 hỏi địa điểm." },
  { "audio": "games/nghe/audio/bai-1/03.mp3", "q": "他明天去北京。", "o": ["Đúng", "Sai"], "a": 1 },
  { "text": "苹果", "pinyin": "píngguǒ", "vi": "quả táo", "o": ["quả táo", "quả chuối", "con mèo"], "a": 0 }
 ]
}
```

| Trường | Bắt buộc | Ý nghĩa |
|---|---|---|
| `o` | ✓ | 2 hoặc 3 đáp án (chữ ngắn, tối đa khoảng 6 chữ Hán). 2 đáp án thì làn giữa bị chặn. |
| `a` | ✓ | Vị trí đáp án đúng trong `o`, **đếm từ 0** (0 = đáp án đầu tiên). |
| `audio` | một trong hai | File mp3, đường dẫn tính từ gốc web (thư mục `public/`). |
| `text` | một trong hai | Câu tiếng Trung. Không có `audio` thì giọng đọc của trình duyệt đọc câu này. Có `audio` thì chỉ dùng để hiện chữ ở thẻ giải thích (và dự phòng khi không tải được mp3). |
| `start`, `end` | | Chỉ phát đoạn từ giây `start` đến giây `end` của file mp3 (VD file đọc 2 lần thì chỉ lấy lần đầu). |
| `py` | | Pinyin của từng đáp án, cùng thứ tự với `o`. |
| `pinyin`, `vi` | | Pinyin và nghĩa của `text`, hiện ở thẻ giải thích. |
| `q` | | Câu cần chọn Đúng/Sai, luôn hiện trên màn hình khi nghe. Dùng với `"o": ["Đúng", "Sai"]`. |
| `n` | | Giải thích ngắn, hiện khi người chơi chọn sai. |

## 3. Thêm bộ mới
1. Bỏ file mp3 vào `public/games/nghe/audio/<tên-bộ>/` (nên dưới 300 KB mỗi file, mono 64 kbps là đủ).
2. Tạo file `public/games/nghe/<tên-bộ>.json` như trên.
3. Thêm một dòng vào `packs` trong `index.json`.
4. Đẩy lên nhánh `main` → Cloudflare tự đăng. File mp3 là file tĩnh nên phát không giới hạn, không tốn phí.

Kiểm tra nhanh: JSON phải hợp lệ (dán vào https://jsonlint.com nếu không chắc). Câu nào thiếu `o`/`a` hoặc có hơn 3 đáp án sẽ bị bỏ qua.

## 4. Bộ HSK1–3 có sẵn
`hsk1.json`, `hsk2.json`, `hsk3.json` được tạo tự động từ file nghe của bài kiểm tra xếp lớp (`public/placement/`) bằng `python3 scripts/games/build-nghe-packs.py` (cần ffmpeg). Chạy lại script sẽ ghi đè 3 file này, không đụng tới bộ khác.
