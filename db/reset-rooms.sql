-- (선택) 모든 학생의 집을 빈 방으로 되돌립니다. 지금까지 놓은 가구가 모두 사라지니, 테스트 가구를 비우고 싶을 때 한 번만 실행하세요.
-- 포인트는 건드리지 않습니다. (db/schema.sql 에는 넣지 않았어요 — 실수로 다시 실행해도 안전하도록)
UPDATE house_rooms SET layout = '[]'::jsonb, updated_at = NOW();
