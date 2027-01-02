-- Mọt Tiếng Trung — nâng cấp 012: đề tập của thú cưng bám theo bài học viên đang học.
-- Chạy SAU 011. Chạy lại nhiều lần không sao. Không xoá dữ liệu đang có.
-- SAU ĐÓ chạy nhap-cms/012_de-tap.sql (kho câu tự soạn, KHÔNG đưa lên GitHub).

-- farm_open trả thêm `hoc`: bài mở gần nhất và trạng thái từng bài, để máy chủ biết đang học tới đâu
create or replace function public.farm_open(p_secret text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare f public.farms; v_bai int; c jsonb; pr jsonb; ls jsonb; v_hoc jsonb;
begin
  perform public.sv_vao(p_secret, 'farm', 90, 60);
  select * into f from public.farms where user_id = auth.uid();
  select progress into pr from public.profiles where id = auth.uid();
  ls := case when jsonb_typeof(pr->'lessons') = 'object' then pr->'lessons' else '{}'::jsonb end;
  select count(*) filter (where l.value->>'s' = 'done'), coalesce(jsonb_object_agg(l.key, l.value->>'s') filter (where l.key ~ '^[1-6]-[0-9]{1,2}$'), '{}'::jsonb)
    into v_bai, v_hoc from jsonb_each(ls) l where jsonb_typeof(l.value) = 'object';
  select data into c from public.private_data where key = 'nong_trai';
  if c is null then raise exception 'Nông trại chưa có cấu hình.'; end if;
  return jsonb_build_object('data', f.data, 'rev', coalesce(f.rev, 0), 'so_bai', v_bai, 'config', c,
    'qua_rong', coalesce((select so from public.farm_gifts where user_id = auth.uid() and loai = 'rong'), 0),
    'hoc', jsonb_build_object('last', pr->>'lastLesson', 'bai', v_hoc));
end $$;

-- Từ vựng của các bài được chọn (tối đa 6 bài) và câu tự soạn của bậc đó, chỉ tới bài đang học
create or replace function public.farm_de(p_secret text, p_cap int, p_bai int[]) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.ai_secret_ok(p_secret) then raise exception 'Sai khoá máy chủ.'; end if;
  if not public.has_role(array['student','admin','editor']) then raise exception 'Phần này dành cho Học viên.'; end if;
  return jsonb_build_object(
    'bai', coalesce((select jsonb_agg(jsonb_build_object('n', (c.data->>'n')::int, 'vocab', coalesce(c.data->'vocab', '[]'::jsonb))) from public.content c
      where c.id = any (select 'ls:' || p_cap || '-' || n from unnest(p_bai[1:6]) n)), '[]'::jsonb),
    'soan', coalesce((select jsonb_agg(q) from public.private_data d, jsonb_array_elements(case when jsonb_typeof(d.data->(p_cap::text)) = 'array' then d.data->(p_cap::text) else '[]'::jsonb end) q
      where d.key = 'de_tap' and (q->>'b')::int <= (select max(n) from unnest(p_bai) n)), '[]'::jsonb));
end $$;
revoke all on function public.farm_open(text) from public, anon;
revoke all on function public.farm_de(text, int, int[]) from public, anon;
grant execute on function public.farm_open(text) to authenticated;
grant execute on function public.farm_de(text, int, int[]) to authenticated;
notify pgrst, 'reload schema';
