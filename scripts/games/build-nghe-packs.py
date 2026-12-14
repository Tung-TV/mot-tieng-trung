#!/usr/bin/env python3
"""Tạo bộ câu cho game "Mọt chạy đường nghe" từ file nghe có sẵn của bài kiểm tra xếp lớp.

Mỗi file nghe HSK đọc 2 lần; script tìm khoảng lặng ở giữa file để game chỉ phát lần đọc đầu
(trường start/end tính bằng giây). Cần ffmpeg. Chạy từ thư mục gốc dự án:

    python3 scripts/games/build-nghe-packs.py

Kết quả: public/games/nghe/hsk1.json, hsk2.json, hsk3.json (ghi đè). Không đụng tới các bộ khác.
"""
import json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / 'public'
OUT = PUB / 'games' / 'nghe'
LEVELS = [1, 2, 3]  # HSK4–6: 4 đáp án và đoạn nghe 1–2 phút, không hợp game chạy


def silences(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(path), '-af', 'silencedetect=n=-35dB:d=0.6', '-f', 'null', '-'],
                       capture_output=True, text=True)
    h, m, sec = re.search(r'Duration: (\d+):(\d+):([\d.]+)', r.stderr).groups()
    dur = int(h) * 3600 + int(m) * 60 + float(sec)
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', r.stderr)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r.stderr)]
    pairs = []
    for s in st:
        e = next((x for x in en if x > s), dur)
        pairs.append((s, e))
    lead = en[0] if en and (not st or en[0] < st[0]) else 0.0
    return dur, lead, pairs


def trim(path):
    dur, lead, pairs = silences(path)
    mid = dur / 2
    gaps = [(s, e) for s, e in pairs if dur * 0.3 < (s + e) / 2 < dur * 0.7]
    if not gaps:
        return round(max(0, lead - 0.2), 2), None
    s, e = min(gaps, key=lambda g: abs((g[0] + g[1]) / 2 - mid))
    return round(max(0, lead - 0.2), 2), round(s + 0.25, 2)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for lv in LEVELS:
        src = json.loads((PUB / 'placement' / f'hsk{lv}.json').read_text(encoding='utf-8'))
        items = []
        for x in src['items']:
            if x.get('sk') != 'L' or not x.get('clip'):
                continue
            start, end = trim(PUB / x['clip'])
            opts = [o[1].replace(' (√)', '').replace(' (×)', '') for o in x['o']]
            it = {'id': x['id'], 'audio': x['clip'], 'start': start, 'end': end, 'o': opts, 'a': x['a']}
            pys = [o[0] for o in x['o']]
            if any(pys):
                it['py'] = pys
            if x.get('q'):
                it['q'] = x['q'][1]
            items.append(it)
        pack = {'title': f'HSK{lv} · file nghe thật', 'level': f'HSK{lv}', 'items': items}
        (OUT / f'hsk{lv}.json').write_text(json.dumps(pack, ensure_ascii=False, indent=0), encoding='utf-8')
        print(f'HSK{lv}: {len(items)} câu, thiếu điểm cắt: {sum(1 for i in items if i["end"] is None)}')


if __name__ == '__main__':
    sys.exit(main())
