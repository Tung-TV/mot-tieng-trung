-- Mọt Tiếng Trung — nâng cấp 009: quản trị viên tặng trứng rồng cho từng Học viên.
-- Chạy SAU 008. Chạy lại nhiều lần không sao. Không xoá dữ liệu đang có.
-- Mỗi tài khoản nhận tối đa một trứng rồng. Chỉ quản trị viên tặng và xem được danh sách.

create table if not exists public.farm_gifts (user_id uuid not null references public.profiles(id) on delete cascade, loai text not null default 'rong', by_user uuid, at timestamptz not null default now(), primary key (user_id, loai));
alter table public.farm_gifts enable row level security;
revoke all on public.farm_gifts from anon, authenticated;
grant select on public.farm_gifts to authenticated;
drop policy if exists farm_gifts_admin on public.farm_gifts;
create policy farm_gifts_admin on public.farm_gifts for select to authenticated using (public.has_role(array['admin']));

create or replace function public.tang_trung_rong(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(array['admin']) then raise exception 'Chỉ quản trị viên được tặng trứng rồng.'; end if;
  if not exists (select 1 from public.profiles where id = p_user and role in ('student','admin','editor')) then raise exception 'Nông trại chỉ dành cho Học viên, tài khoản này chưa phải Học viên.'; end if;
  insert into public.farm_gifts (user_id, loai, by_user) values (p_user, 'rong', auth.uid()) on conflict do nothing;
  if not found then raise exception 'Tài khoản này đã được tặng trứng rồng rồi.'; end if;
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
    'qua_rong', exists (select 1 from public.farm_gifts where user_id = auth.uid() and loai = 'rong'));
end $$;
notify pgrst, 'reload schema';
