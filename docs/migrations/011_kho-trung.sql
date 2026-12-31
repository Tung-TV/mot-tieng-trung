-- Mọt Tiếng Trung — nâng cấp 011: tặng được nhiều trứng rồng cho cùng một Học viên.
-- Chạy SAU 009. Chạy lại nhiều lần không sao. Không xoá dữ liệu đang có: ai đã được tặng thì vẫn tính là một quả.
-- Trứng vào kho của Học viên. Mỗi lúc ấp một quả, đủ ngày mới nở: phần đó máy chủ (functions/_lib/nong-trai.js) tính.

alter table public.farm_gifts add column if not exists so int not null default 1 check (so between 1 and 50);

create or replace function public.tang_trung_rong(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(array['admin']) then raise exception 'Chỉ quản trị viên được tặng trứng rồng.'; end if;
  if not exists (select 1 from public.profiles where id = p_user and role in ('student','admin','editor')) then raise exception 'Nông trại chỉ dành cho Học viên, tài khoản này chưa phải Học viên.'; end if;
  if exists (select 1 from public.farm_gifts where user_id = p_user and loai = 'rong' and so >= 50) then raise exception 'Tài khoản này đã nhận tối đa 50 trứng rồng.'; end if;
  insert into public.farm_gifts as g (user_id, loai, by_user) values (p_user, 'rong', auth.uid())
    on conflict (user_id, loai) do update set so = g.so + 1, by_user = excluded.by_user, at = now();
end $$;
revoke all on function public.tang_trung_rong(uuid) from public, anon;
grant execute on function public.tang_trung_rong(uuid) to authenticated;

create or replace function public.farm_open(p_secret text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare f public.farms; v_bai int; c jsonb;
begin
  perform public.sv_vao(p_secret, 'farm', 90, 60);
  select * into f from public.farms where user_id = auth.uid();
  select count(*) into v_bai from public.profiles p, jsonb_each(case when jsonb_typeof(p.progress->'lessons') = 'object' then p.progress->'lessons' else '{}'::jsonb end) l
   where p.id = auth.uid() and jsonb_typeof(l.value) = 'object' and l.value->>'s' = 'done';
  select data into c from public.private_data where key = 'nong_trai';
  if c is null then raise exception 'Nông trại chưa có cấu hình.'; end if;
  return jsonb_build_object('data', f.data, 'rev', coalesce(f.rev, 0), 'so_bai', v_bai, 'config', c,
    'qua_rong', coalesce((select so from public.farm_gifts where user_id = auth.uid() and loai = 'rong'), 0));
end $$;
notify pgrst, 'reload schema';
