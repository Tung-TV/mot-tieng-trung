-- Mọt Tiếng Trung — nâng cấp 007: lưu nông trại theo tài khoản (đổi máy vẫn còn vườn và thú cưng).
-- Chạy SAU 002–006. Chạy lại nhiều lần không sao (idempotent). Chỉ THÊM bảng và 2 hàm mới, không đụng dữ liệu đang có.
--
--  • Bảng riêng, không để chung trong profiles.progress, để lưu nông trại không bao giờ ghi đè tiến độ học.
--  • Không ai đọc/ghi thẳng vào bảng; chỉ qua 2 hàm dưới, và mỗi người chỉ chạm được nông trại của mình.
--  • has_role() đã kiểm tra học viên còn hạn và đúng phiên đăng nhập mới nhất.
--  • rev = số lần lưu. Máy nào gửi lên với rev cũ thì không ghi đè, mà nhận lại bản mới để tự xử lý.

create table if not exists public.farms (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  data       jsonb not null,
  rev        int not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.farms enable row level security;
revoke all on public.farms from anon, authenticated;

create or replace function public.my_farm() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(array['student','admin','editor']) then raise exception 'Nông trại dành cho Học viên.'; end if;
  return (select jsonb_build_object('rev', rev, 'data', data) from public.farms where user_id = auth.uid());
end $$;

create or replace function public.save_farm(p_data jsonb, p_rev int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r public.farms;
begin
  if not public.has_role(array['student','admin','editor']) then raise exception 'Nông trại dành cho Học viên.'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) > 60000 then raise exception 'Dữ liệu nông trại không hợp lệ.'; end if;
  if coalesce(p_rev, 0) = 0 then
    insert into public.farms (user_id, data) values (auth.uid(), p_data) on conflict (user_id) do nothing returning * into r;
  else
    update public.farms set data = p_data, rev = rev + 1, updated_at = now() where user_id = auth.uid() and rev = p_rev returning * into r;
  end if;
  if r.user_id is not null then return jsonb_build_object('ok', true, 'rev', r.rev); end if;
  select * into r from public.farms where user_id = auth.uid();
  return jsonb_build_object('ok', false, 'rev', coalesce(r.rev, 0), 'data', r.data);
end $$;

revoke all on function public.my_farm() from public, anon;
revoke all on function public.save_farm(jsonb, int) from public, anon;
grant execute on function public.my_farm() to authenticated;
grant execute on function public.save_farm(jsonb, int) to authenticated;
notify pgrst, 'reload schema';
