-- Mọt Tiếng Trung — nâng cấp 010: khoá đường cũ. CHỈ chạy sau khi bản web dùng /api/farm và /api/xep-bac đã lên.
-- Từ đây trình duyệt không còn quyền tự ghi nông trại (save_farm) và tự báo đạt bài xếp bậc (placement_pass).
revoke all on function public.save_farm(jsonb, int) from public, anon, authenticated;
revoke all on function public.my_farm() from public, anon, authenticated;
revoke all on function public.placement_pass(int) from public, anon, authenticated;
notify pgrst, 'reload schema';
