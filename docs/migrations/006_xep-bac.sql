-- Mọt Tiếng Trung — nâng cấp 006: bài test xếp bậc cho Học viên mới kích hoạt.
-- Chạy SAU 002–005. Chạy lại nhiều lần không sao (idempotent).
--
-- Học viên bấm nút "Kiểm tra trình độ" → chọn HSK N → làm 10 câu (5 nghe + 5 đọc) lấy ngẫu nhiên từ đề thi thử HSK N.
-- Đúng từ 6 câu → web gọi placement_pass(N): mọi chặng từ đầu lộ trình tới chặng HSK N được đánh dấu đã học
-- (chặng HSK N+1 mở để học tiếp). Mỗi tài khoản chỉ được ghi nhận 1 lần.
-- Chọn "Mới bắt đầu" thì web tự ghi progress.placement = { beginner: true } (không cần hàm này).

create or replace function public.placement_pass(p_level int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p public.profiles; prog jsonb; s record; v_found boolean := false; marked text[] := '{}'; tests jsonb; done jsonb; sid text;
begin
  if not public.has_role(array['student']) then raise exception 'Bài test xếp bậc dành cho Học viên.'; end if;
  if p_level is null or p_level < 1 or p_level > 6 then raise exception 'Bậc không hợp lệ.'; end if;
  select * into p from public.profiles where id = auth.uid() for update;
  prog := coalesce(p.progress, '{}'::jsonb);
  if coalesce((prog->'placement'->>'passed')::boolean, false) then raise exception 'Tài khoản đã làm bài test xếp bậc rồi.'; end if;
  -- các chặng theo thứ tự lộ trình, tới hết chặng có tên "HSK<p_level>"
  for s in select id, data->>'title' as title from public.content where kind = 'stage' order by sort loop
    marked := marked || s.id;
    if coalesce(s.title, '') ~* ('^HSK\s*' || p_level || '([^0-9]|$)') then v_found := true; exit; end if;
  end loop;
  if not v_found then raise exception 'Không tìm thấy chặng HSK%.', p_level; end if;
  tests := coalesce(prog->'tests', '{}'::jsonb);
  done := coalesce(prog->'done', '[]'::jsonb);
  foreach sid in array marked loop
    tests := tests || jsonb_build_object(sid, coalesce(tests->sid, '{}'::jsonb)
             || jsonb_build_object('passed', true, 'pending', false, 'placement', true, 'best', greatest(coalesce((tests->sid->>'best')::int, 0), 100)));
    if not done ? sid then done := done || to_jsonb(sid); end if;
  end loop;
  prog := prog || jsonb_build_object('tests', tests, 'done', done,
            'placement', jsonb_build_object('passed', true, 'level', p_level, 'at', (extract(epoch from now()) * 1000)::bigint));
  perform set_config('mot.trusted', '1', true);
  update public.profiles set progress = prog where id = p.id;
  perform set_config('mot.trusted', '', true);
  return jsonb_build_object('level', p_level, 'stages', to_jsonb(marked));
end $$;
grant execute on function public.placement_pass(int) to authenticated;
