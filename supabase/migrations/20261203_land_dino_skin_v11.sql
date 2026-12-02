-- 공룡나라 v1.1 (2026-12-03): 「공룡 움직이기」 켜기/끄기 버튼(학생 공룡나라·교사 크게 띄우기)
-- 「움직임 줄이기」가 켜진 기기에서도 천천히 걷기(들썩임·날갯짓 없음). 버전 기록만 추가 — 표·함수는 바꾸지 않음
update public.land_activities set current_version = '1.1', updated_at = now() where slug = 'dino-skin';
insert into public.land_activity_versions (activity_slug, version, changes) values
  ('dino-skin', '1.1', '「공룡 움직이기」 켜기/끄기 버튼 추가. 움직임 줄이기 기기에서는 천천히 걷기만(들썩임·날갯짓 없음), 끄면 기기에 기억')
on conflict do nothing;
