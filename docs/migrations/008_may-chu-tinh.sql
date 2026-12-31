-- Mọt Tiếng Trung — nâng cấp 008: máy chủ tính xu nông trại và chấm bài test xếp bậc.
-- Chạy SAU 002–007. Chạy lại nhiều lần không sao (idempotent). Không xoá dữ liệu đang có.
-- SAU ĐÓ chạy file cấu hình riêng nhap-cms/008_cau-hinh.sql (giá, từ vựng, công thức, đáp án) — file đó KHÔNG đưa lên GitHub.
--
--  • private_data: giá, tỉ lệ, đáp án. Không ai đọc được qua API; chỉ hàm có khoá bí mật của Cloudflare (AI_GRADE_SECRET).
--  • Chưa khoá đường cũ, để web đang chạy không hỏng. Khi bản web mới đã lên thì chạy 010_khoa-duong-cu.sql.

create table if not exists public.private_data (key text primary key, data jsonb not null, updated_at timestamptz not null default now());
alter table public.private_data enable row level security;
revoke all on public.private_data from anon, authenticated;

-- Số lần gọi trong phút của mỗi người, chặn chương trình bấm tự động
create table if not exists public.api_hits (user_id uuid not null references public.profiles(id) on delete cascade, viec text not null, phut timestamptz not null, n int not null default 1, primary key (user_id, viec));
alter table public.api_hits enable row level security;
revoke all on public.api_hits from anon, authenticated;

create or replace function public.sv_vao(p_secret text, p_viec text, p_max int, p_giay int) returns void
language plpgsql security definer set search_path = public as $$
declare v_n int; v_moc timestamptz := to_timestamp(floor(extract(epoch from now()) / p_giay) * p_giay);
begin
  if not public.ai_secret_ok(p_secret) then raise exception 'Sai khoá máy chủ.'; end if;
  if not public.has_role(array['student','admin','editor']) then raise exception 'Phần này dành cho Học viên.'; end if;
  insert into public.api_hits as h (user_id, viec, phut) values (auth.uid(), p_viec, v_moc)
  on conflict (user_id, viec) do update set n = case when h.phut = excluded.phut then h.n + 1 else 1 end, phut = excluded.phut returning h.n into v_n;
  if v_n > p_max then raise exception 'Bạn thao tác nhanh quá, chờ một chút rồi thử lại nhé.'; end if;
end $$;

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
  return jsonb_build_object('data', f.data, 'rev', coalesce(f.rev, 0), 'so_bai', v_bai, 'config', c);
end $$;

create or replace function public.farm_commit(p_secret text, p_data jsonb, p_rev int) returns boolean
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if not public.ai_secret_ok(p_secret) then raise exception 'Sai khoá máy chủ.'; end if;
  if not public.has_role(array['student','admin','editor']) then raise exception 'Phần này dành cho Học viên.'; end if;
  if coalesce(p_rev, 0) = 0 then
    insert into public.farms (user_id, data) values (auth.uid(), p_data) on conflict (user_id) do nothing returning user_id into v_id;
  else
    update public.farms set data = p_data, rev = rev + 1, updated_at = now() where user_id = auth.uid() and rev = p_rev returning user_id into v_id;
  end if;
  return v_id is not null;
end $$;

create or replace function public.placement_keys(p_secret text, p_level int) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform public.sv_vao(p_secret, 'xepbac', 5, 3600); -- 5 lần nộp mỗi giờ, để không dò được đáp án
  return (select data->(p_level::text) from public.private_data where key = 'xep_bac');
end $$;

create or replace function public.placement_pass_sv(p_secret text, p_level int) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.ai_secret_ok(p_secret) then raise exception 'Sai khoá máy chủ.'; end if;
  return public.placement_pass(p_level);
end $$;

revoke all on function public.sv_vao(text, text, int, int) from public, anon, authenticated;
revoke all on function public.farm_open(text) from public, anon;
revoke all on function public.farm_commit(text, jsonb, int) from public, anon;
revoke all on function public.placement_keys(text, int) from public, anon;
revoke all on function public.placement_pass_sv(text, int) from public, anon;
grant execute on function public.farm_open(text) to authenticated;
grant execute on function public.farm_commit(text, jsonb, int) to authenticated;
grant execute on function public.placement_keys(text, int) to authenticated;
grant execute on function public.placement_pass_sv(text, int) to authenticated;
notify pgrst, 'reload schema';
