-- Math Land Explorers · 공룡나라: 보로노이 비늘 공방 (2026-12-03) — 선생님 허락 후 실행
-- 1) 활동 등록 + 버전 기록
-- 2) 하트 표 land_dino_likes (학생 저장 land_save 가 detail 을 통째로 덮어쓰므로 하트는 따로 둠)
-- 3) 학생 함수 land_dino_land(공룡나라 불러오기, 읽기만) · land_dino_like(하트 누르기·취소)
-- 4) 교사 함수 land_t_dino_likes(기록별 받은 하트 수)
-- 학생 공룡 그림은 저장된 설정값(detail.sent)으로 화면에서 다시 그림 → 보관함·업로드 서버 작업은 바꾸지 않음
-- 기존 표·함수는 바꾸지 않습니다.

insert into public.land_activities (slug, title, summary, grade_group, grade_label, unit, mode, mode_label, status,
                                    entry_url, art, theme, keywords, due_text, sort_order, current_version)
values ('dino-skin', '공룡나라: 보로노이 비늘 공방', '씨앗을 놓아 보로노이 비늘 무늬 공룡을 만들고, 반 친구들 공룡이 모인 공룡나라로 보내요.',
        'high', '고1 공통수학2', '직선의 방정식', 'class', '수업', 'open',
        'activities/dino-skin/', 'dino', '#E6F2E3',
        '공룡 보로노이 비늘 씨앗 수직이등분선 공룡나라 하트 공통수학2 고등학교 수업', null, 17, '1.0')
on conflict (slug) do nothing;

insert into public.land_activity_versions (activity_slug, version, changes) values
  ('dino-skin', '1.0', '공룡 5종(익룡 포함)에 씨앗을 직접 놓아 보로노이 비늘 만들기(빈 공룡/씨앗 20개 시작, 놓기·옮기기·색칠·지우기·되돌리기), 공룡나라(반별, 움직임, 이름 가림), 하트, 교사 현황판')
on conflict do nothing;

create table if not exists public.land_dino_likes (
  record_id  bigint      not null references public.land_records(id) on delete cascade,   -- 하트를 받은 공룡(기록)
  student_id bigint      not null references public.land_students(id) on delete cascade,  -- 하트를 누른 학생
  created_at timestamptz not null default now(),
  primary key (record_id, student_id)
);
alter table public.land_dino_likes enable row level security;
revoke all on table public.land_dino_likes from anon, authenticated;

-- 이름 가리기(탈출 순위 land_fe_rank 와 같은 규칙: 김*, 김*윤, 남**수)
create or replace function private.land_mask_name(p_name text)
returns text language sql immutable set search_path = '' as $$
  select case when char_length(p_name) <= 1 then p_name
              when char_length(p_name) = 2 then left(p_name, 1) || '*'
              else left(p_name, 1) || repeat('*', char_length(p_name) - 2) || right(p_name, 1) end;
$$;

-- 학생: 공룡나라 불러오기 — 같은 운영·같은 반·재학 학생 중 「보내기」 한 공룡만. 친구 이름은 가림, 본인만 실명.
-- 하트 수는 내 공룡이 받은 것만 돌려줌(친구 공룡의 하트 수는 학생에게 보이지 않음)
create or replace function public.land_dino_land(p_token text, p_run_id bigint)
returns json language plpgsql stable security definer set search_path = '' as $$
declare
  s public.land_students := private.land_student_of(p_token);
  r public.land_runs;
  v_state text;
begin
  if s.id is null then return json_build_object('ok', false, 'code', 'no_session'); end if;
  select * into r from public.land_runs where id = p_run_id and activity_slug = 'dino-skin';
  if r.id is null then return json_build_object('ok', false, 'code', 'no_run'); end if;
  v_state := private.land_run_state(r, s);
  if v_state not in ('ok', 'closed', 'ended') then return json_build_object('ok', false, 'code', v_state); end if;

  return json_build_object('ok', true, 'grade', s.grade, 'class_no', s.class_no, 'can_like', v_state = 'ok',
    'my_hearts', (select count(*) from public.land_dino_likes l join public.land_records x on x.id = l.record_id
                   where x.run_id = r.id and x.student_id = s.id),
    'list', coalesce((
      select json_agg(json_build_object(
               'record_id', x.id,
               'name', case when st.id = s.id then st.name else private.land_mask_name(st.name) end,
               'me', st.id = s.id,
               'sent', x.detail -> 'sent',
               'liked', exists (select 1 from public.land_dino_likes l where l.record_id = x.id and l.student_id = s.id))
             order by x.id)
        from public.land_records x
        join public.land_students st on st.id = x.student_id
       where x.run_id = r.id
         and st.grade = s.grade and st.class_no = s.class_no and st.status = 'active'
         and jsonb_typeof(x.detail -> 'sent') = 'object'
         and jsonb_typeof(x.detail #> '{sent,seeds}') = 'array'), '[]'::json));
end $$;

-- 학생: 하트 누르기(p_on = true)·취소(false). 운영이 열려 있을 때만, 같은 반 친구가 보낸 공룡에만, 내 공룡은 안 됨
create or replace function public.land_dino_like(p_token text, p_record_id bigint, p_on boolean)
returns json language plpgsql security definer set search_path = '' as $$
declare
  s public.land_students := private.land_student_of(p_token);
  x public.land_records;
  r public.land_runs;
  t public.land_students;
  v_state text;
begin
  if s.id is null then return json_build_object('ok', false, 'code', 'no_session'); end if;
  select * into x from public.land_records where id = p_record_id;
  if x.id is null then return json_build_object('ok', false, 'code', 'no_record'); end if;
  select * into r from public.land_runs where id = x.run_id and activity_slug = 'dino-skin';
  if r.id is null then return json_build_object('ok', false, 'code', 'no_record'); end if;
  v_state := private.land_run_state(r, s);
  if v_state <> 'ok' then return json_build_object('ok', false, 'code', v_state); end if;
  if x.student_id = s.id then return json_build_object('ok', false, 'code', 'own'); end if;
  select * into t from public.land_students where id = x.student_id;
  if t.grade <> s.grade or t.class_no <> s.class_no or t.status <> 'active'
     or jsonb_typeof(x.detail -> 'sent') <> 'object' then
    return json_build_object('ok', false, 'code', 'not_allowed');
  end if;

  if p_on then
    insert into public.land_dino_likes (record_id, student_id) values (x.id, s.id) on conflict do nothing;
  else
    delete from public.land_dino_likes where record_id = x.id and student_id = s.id;
  end if;
  return json_build_object('ok', true, 'liked', coalesce(p_on, false));
end $$;

-- 교사: 기록별 받은 하트 수 (현황판 카드·CSV)
create or replace function public.land_t_dino_likes(p_year integer)
returns json language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.land_need_teacher();
  return coalesce((
    select json_agg(json_build_object('record_id', x.id, 'hearts', (select count(*) from public.land_dino_likes l where l.record_id = x.id)))
      from public.land_records x
      join public.land_runs r on r.id = x.run_id
     where r.activity_slug = 'dino-skin' and r.school_year = p_year), '[]'::json);
end $$;

revoke all on function public.land_dino_land(text, bigint) from public;
revoke all on function public.land_dino_like(text, bigint, boolean) from public;
revoke all on function public.land_t_dino_likes(integer) from public;
grant execute on function public.land_dino_land(text, bigint) to anon, authenticated;
grant execute on function public.land_dino_like(text, bigint, boolean) to anon, authenticated;
grant execute on function public.land_t_dino_likes(integer) to authenticated;
revoke execute on function public.land_t_dino_likes(integer) from anon;
revoke all on function private.land_mask_name(text) from public, anon, authenticated;
