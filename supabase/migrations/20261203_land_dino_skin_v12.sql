-- 공룡나라 v1.2 (2026-12-03): 첫 화면(제목·공룡 행진·소개)과 「하는 방법」(4단계 + 수학 비밀: 수직이등분선) 추가, 공룡나라 배경(화산·옛 식물·잠자리·거북·알 둥지)
-- 버전 기록만 추가 — 표·함수는 바꾸지 않음 (v1.1 기록이 없으면 함께 넣음)
insert into public.land_activity_versions (activity_slug, version, changes) values
  ('dino-skin', '1.1', '「공룡 움직이기」 켜기/끄기 버튼 추가. 움직임 줄이기 기기에서는 천천히 걷기만(들썩임·날갯짓 없음), 끄면 기기에 기억'),
  ('dino-skin', '1.2', '첫 화면(제목·공룡 행진·소개 글) 추가, 「하는 방법」 안내(공룡 고르기 → 씨앗 놓기 → 옮기기·색칠·지우기 → 공룡나라로 보내기, 수학 비밀: 경계 = 수직이등분선), 공방 화면에서도 다시 보기. 공룡나라 배경 꾸미기(화산·연기, 소철·속새·고사리, 잠자리·거북·알 둥지)')
on conflict do nothing;
update public.land_activities set current_version = '1.2', updated_at = now() where slug = 'dino-skin';
