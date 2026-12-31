#!/bin/sh
# Làm nét tranh động 214 bộ thủ: bản gốc 400×346 nén mạnh nên mờ và lem viền → khử lem, phóng 1000×866, làm sắc viền.
# Nhãn màu (bt601) là bắt buộc: thiếu nó thì trình duyệt coi video cao trên 720 là bt709 và hiện lệch màu.
# Dùng: sh scripts/luyen/net-video.sh <site/bt/img> <thư mục ra>   (chạy lại sẽ bỏ qua tệp đã xong)
# Chạy SAU build.py (build.py chép bản gốc vào public/luyen/bt/img), rồi chép thư mục ra đè lên public/luyen/bt/img.
IN="$1"; OUT="$2"; mkdir -p "$OUT"
one() {
  o="$OUT/$(basename "$1")"; [ -s "$o" ] && return 0
  S="unsharp=9:9:3"
  nice ffmpeg -v error -nostdin -y -threads 2 -filter_threads 3 -i "$1" -an -vf "hqdn3d=2:2:4:4,scale=1000:866:flags=spline,format=gbrp,median=radius=4,$S,median=radius=3,$S,median=radius=2,format=yuv420p" \
    -c:v libx264 -preset medium -crf 28 -tune animation -bsf:v h264_metadata=colour_primaries=6:transfer_characteristics=6:matrix_coefficients=6:video_full_range_flag=0 -movflags +faststart "$o.tam.mp4" && mv "$o.tam.mp4" "$o"
}
if [ "$3" = "--mot" ]; then one "$1"; exit; fi
ls "$IN"/*.mp4 | xargs -P 3 -I{} sh "$0" {} "$OUT" --mot
echo "xong $(ls "$OUT"/*.mp4 | wc -l) video, $(du -sh "$OUT" | cut -f1)"
