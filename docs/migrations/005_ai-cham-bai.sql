-- Mọt Tiếng Trung — nâng cấp 005: AI chấm hẳn phần tự luận (viết) và nói của bài kiểm tra.
-- Chạy SAU 002, 003, 004. Chạy lại nhiều lần không sao (idempotent).
--
-- Cách hoạt động:
--  • Học viên nộp bài → submit_test chấm phần trắc nghiệm như cũ, câu viết/nói để "chờ chấm".
--  • Web gọi ngay Cloudflare Function /api/ai-grade → hàm này dùng khoá bí mật "ai_grade" (chỉ nằm trong database
--    và trong biến môi trường AI_GRADE_SECRET của Cloudflare) để lấy đề + gợi ý chấm, cho AI chấm, rồi ghi điểm.
--  • Khoá này chỉ dùng được cho 2 hàm bên dưới, và chỉ với bài của chính người đang đăng nhập.
--    Không cần đưa khoá quản trị (service role) của Supabase cho Cloudflare.
--  • Giáo viên vẫn chấm tay được trong CMS (grade_submission) nếu AI không chấm được một bài nào đó.
--
-- SAU KHI CHẠY FILE NÀY: chạy dòng dưới để lấy khoá, rồi dán vào Cloudflare (xem hướng dẫn trong tin nhắn / README):
--   select value from public.app_secrets where name = 'ai_grade';

-- 1) Bảng khoá bí mật: không ai đọc được qua API (không có policy), chỉ hàm security definer dùng.
create table if not exists public.app_secrets (
  name  text primary key,
  value text not null
);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from anon, authenticated;
insert into public.app_secrets (name, value)
values ('ai_grade', replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''))
on conflict (name) do nothing;

create or replace function public.ai_secret_ok(p_secret text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(length(p_secret), 0) >= 32
     and exists (select 1 from public.app_secrets where name = 'ai_grade' and value = p_secret);
$$;
revoke all on function public.ai_secret_ok(text) from public, anon, authenticated;

-- 2) Phần ghi điểm dùng chung cho giáo viên chấm tay và AI chấm (tách ra từ grade_submission bản 002)
create or replace function public.apply_grade(p_id uuid, p_manual jsonb, p_feedback text, p_by text) returns public.test_submissions
language plpgsql security definer set search_path = public as $$
declare sub public.test_submissions; k jsonb; q record; v_items jsonb; v_earned numeric := 0; v_pct int; v_passed boolean; pass int; prev jsonb; rec jsonb; v jsonb;
begin
  select * into sub from public.test_submissions where id = p_id for update;
  if sub.id is null then raise exception 'Không tìm thấy bài làm.'; end if;
  select data->'keys' into k from public.content where id = 'tk:' || sub.stage_id;
  v_items := sub.items;
  for q in select key as id, value as v from jsonb_each(coalesce(k, '{}')) where value->>'type' in ('write','speak') loop
    v_items := v_items || jsonb_build_object(q.id, least(greatest(coalesce((p_manual->>q.id)::numeric, 0), 0), coalesce((q.v->>'points')::numeric, 1)));
  end loop;
  for v in select value from jsonb_each(v_items) loop
    if jsonb_typeof(v) = 'number' then v_earned := v_earned + (v #>> '{}')::numeric; end if;
  end loop;
  select coalesce((data->'test'->>'pass')::int, 70) into pass from public.content where id = 'sd:' || sub.stage_id;
  v_pct := case when sub.total > 0 then round(v_earned * 100 / sub.total) else 0 end;
  v_passed := v_pct >= coalesce(pass, 70);
  update public.test_submissions set items = v_items, earned = v_earned, pct = v_pct, passed = v_passed, status = 'graded',
         feedback = p_feedback, graded_at = now(), graded_by = p_by
   where id = p_id returning * into sub;
  select coalesce(progress->'tests'->sub.stage_id, '{}'::jsonb) into prev from public.profiles where id = sub.user_id;
  rec := prev || jsonb_build_object('best', greatest(coalesce((prev->>'best')::int, 0), v_pct), 'last', v_pct,
           'passed', coalesce((prev->>'passed')::boolean, false) or v_passed, 'feedback', coalesce(p_feedback, ''),
           'pending', case when prev->>'lastSub' = p_id::text then false else coalesce((prev->>'pending')::boolean, false) end);
  perform public.record_test(sub.user_id, sub.stage_id, rec);
  return sub;
end $$;
revoke all on function public.apply_grade(uuid, jsonb, text, text) from public, anon, authenticated;

-- giáo viên chấm tay: giữ nguyên tên + tham số như bản 002
create or replace function public.grade_submission(p_id uuid, p_manual jsonb, p_feedback text) returns public.test_submissions
language plpgsql security definer set search_path = public as $$
declare who text;
begin
  if not public.has_role(array['editor','admin']) then raise exception 'Chỉ biên tập/quản trị được chấm bài.'; end if;
  select email into who from public.profiles where id = auth.uid();
  return public.apply_grade(p_id, p_manual, p_feedback, who);
end $$;
grant execute on function public.grade_submission(uuid, jsonb, text) to authenticated;

-- 3) AI lấy đề + gợi ý chấm + bài làm của một bài đang chờ chấm (chỉ bài của chính người đang đăng nhập)
create or replace function public.ai_grade_context(p_id uuid, p_secret text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare sub public.test_submissions; k jsonb; d jsonb; qs jsonb := '[]'; q record; n int; v_no int := 0;
begin
  if not public.ai_secret_ok(p_secret) then raise exception 'Sai khoá AI chấm bài.'; end if;
  select * into sub from public.test_submissions where id = p_id;
  if sub.id is null or sub.user_id is distinct from auth.uid() then raise exception 'Không tìm thấy bài làm.'; end if;
  if sub.status <> 'pending' then return jsonb_build_object('status', sub.status); end if;
  -- giới hạn để không dùng hết hạn mức AI miễn phí của cả web: 30 bài AI chấm / người / ngày
  select count(*) into n from public.test_submissions
   where user_id = sub.user_id and graded_by = 'AI' and graded_at > now() - interval '1 day';
  if n >= 30 then raise exception 'Hôm nay bạn đã nộp quá nhiều bài, AI sẽ chấm bài này vào ngày mai.'; end if;
  select data->'keys' into k from public.content where id = 'tk:' || sub.stage_id;
  select data->'test' into d from public.content where id = 'sd:' || sub.stage_id;
  -- đi theo thứ tự câu trong đề để nhận xét ghi đúng "Câu 5"
  for q in select x.qq as v from jsonb_array_elements(coalesce(d->'sections', '[]')) with ordinality s(sec, so),
                  jsonb_array_elements(coalesce(s.sec->'questions', '[]')) with ordinality x(qq, xo)
            order by s.so, x.xo loop
    v_no := v_no + 1;
    if coalesce(k->(q.v->>'id')->>'type', '') in ('write','speak') then
      qs := qs || jsonb_build_array(jsonb_build_object(
        'id', q.v->>'id', 'no', v_no, 'type', k->(q.v->>'id')->>'type', 'points', coalesce((k->(q.v->>'id')->>'points')::numeric, 1),
        'prompt', coalesce(q.v->>'prompt', ''), 'guide', coalesce(k->(q.v->>'id')->>'guide', ''), 'answer', sub.answers->(q.v->>'id')));
    end if;
  end loop;
  return jsonb_build_object('status', sub.status, 'stage', sub.stage_id, 'questions', qs);
end $$;
grant execute on function public.ai_grade_context(uuid, text) to authenticated;

-- 4) AI ghi điểm (chỉ bài của chính người đang đăng nhập, chỉ khi bài còn đang chờ chấm)
create or replace function public.ai_grade_submission(p_id uuid, p_secret text, p_manual jsonb, p_feedback text) returns public.test_submissions
language plpgsql security definer set search_path = public as $$
declare sub public.test_submissions;
begin
  if not public.ai_secret_ok(p_secret) then raise exception 'Sai khoá AI chấm bài.'; end if;
  select * into sub from public.test_submissions where id = p_id for update;
  if sub.id is null or sub.user_id is distinct from auth.uid() then raise exception 'Không tìm thấy bài làm.'; end if;
  if sub.status <> 'pending' then return sub; end if; -- đã được chấm (VD gọi 2 lần cùng lúc)
  return public.apply_grade(p_id, p_manual, p_feedback, 'AI');
end $$;
grant execute on function public.ai_grade_submission(uuid, text, jsonb, text) to authenticated;
