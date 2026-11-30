CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS teachers (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), email TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
 password_hash TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS classrooms (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
 name TEXT NOT NULL, school_year INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM NOW()), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS students (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), classroom_id UUID NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,
 student_code TEXT NOT NULL, display_name TEXT NOT NULL, password_hash TEXT NOT NULL,
 share_calendar BOOLEAN NOT NULL DEFAULT FALSE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 UNIQUE(student_code)
);
CREATE TABLE IF NOT EXISTS mood_records (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
 mood_date DATE NOT NULL, weather TEXT NOT NULL CHECK (weather IN ('sunny','partly_cloudy','cloudy','rain','thunder','unknown')),
 emotions TEXT[] NOT NULL DEFAULT '{}', note TEXT NOT NULL DEFAULT '', self_message TEXT NOT NULL DEFAULT '',
 teacher_request BOOLEAN NOT NULL DEFAULT FALSE, share_today BOOLEAN NOT NULL DEFAULT FALSE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 UNIQUE(student_id, mood_date)
);
CREATE INDEX IF NOT EXISTS mood_records_date_idx ON mood_records(mood_date);
CREATE INDEX IF NOT EXISTS students_classroom_idx ON students(classroom_id);

-- v4: 하루 여러 번의 마음 기록 및 별도 상담 요청
CREATE TABLE IF NOT EXISTS mood_entries (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
 recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 weather TEXT NOT NULL CHECK (weather IN ('sunny','partly_cloudy','cloudy','rain','thunder','unknown')),
 emotions TEXT[] NOT NULL DEFAULT '{}',
 note TEXT NOT NULL DEFAULT '',
 self_message TEXT NOT NULL DEFAULT '',
 share_entry BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE INDEX IF NOT EXISTS mood_entries_student_time_idx ON mood_entries(student_id, recorded_at DESC);
CREATE TABLE IF NOT EXISTS counseling_requests (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
 reason TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','seen','closed')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 seen_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS counseling_requests_status_idx ON counseling_requests(status,created_at DESC);


-- 기본 기능 확장: 다중 마음 기록과 교사 상담 기록
CREATE TABLE IF NOT EXISTS counseling_notes (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE, teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE, content TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE INDEX IF NOT EXISTS counseling_notes_student_time_idx ON counseling_notes(student_id, created_at DESC);
-- 기존 기록 이전(중복 실행 가능)
INSERT INTO mood_entries(student_id, recorded_at, weather, emotions, note, self_message, share_entry) SELECT mr.student_id, (mr.mood_date::timestamp + TIME '12:00'), mr.weather, mr.emotions, mr.note, mr.self_message, mr.share_today FROM mood_records mr WHERE NOT EXISTS (SELECT 1 FROM mood_entries me WHERE me.student_id=mr.student_id AND me.recorded_at::date=mr.mood_date);


-- 마음 숲 마을 설정(기본 비공개)
ALTER TABLE students ADD COLUMN IF NOT EXISTS village_name TEXT NOT NULL DEFAULT '나의 마음 숲';
ALTER TABLE students ADD COLUMN IF NOT EXISTS village_theme TEXT NOT NULL DEFAULT 'spring';
ALTER TABLE students ADD COLUMN IF NOT EXISTS village_items JSONB NOT NULL DEFAULT '["tree","flower","bird"]'::jsonb;
ALTER TABLE students ADD COLUMN IF NOT EXISTS share_calendar BOOLEAN NOT NULL DEFAULT FALSE;

-- 마음 숲 캐릭터 (처음 한 번 선택, 진화 단계는 마음 기록 횟수로 계산)
ALTER TABLE students ADD COLUMN IF NOT EXISTS character_type TEXT;

-- 마음 숲(집) 공개 선택 (기본 비공개) 및 친구 응원 방명록
ALTER TABLE students ADD COLUMN IF NOT EXISTS village_public BOOLEAN NOT NULL DEFAULT FALSE;
CREATE TABLE IF NOT EXISTS cheers (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 from_student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
 to_student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
 message TEXT NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS cheers_to_idx ON cheers(to_student_id, created_at DESC);

-- PTS 도형심리검사 (월 1회, 교사가 중간에 다시 열 수 있음)
CREATE TABLE IF NOT EXISTS pts_results (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
 month TEXT NOT NULL,
 axis1 JSONB NOT NULL,
 axis2 JSONB NOT NULL,
 result JSONB NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS pts_results_student_idx ON pts_results(student_id, created_at DESC);
CREATE TABLE IF NOT EXISTS pts_unlocks (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 used_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS pts_unlocks_student_idx ON pts_unlocks(student_id) WHERE used_at IS NULL;

-- 씨앗 키우기: 포인트 장부, 밭(식물), 수확 컬렉션
CREATE TABLE IF NOT EXISTS point_ledger (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
 amount INT NOT NULL,
 reason TEXT NOT NULL,
 ref_date DATE NOT NULL DEFAULT CURRENT_DATE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS point_ledger_once_idx ON point_ledger(student_id, reason, ref_date) WHERE reason IN ('welcome','daily_record','streak_bonus');
CREATE INDEX IF NOT EXISTS point_ledger_student_idx ON point_ledger(student_id);
CREATE TABLE IF NOT EXISTS garden_plants (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
 slot INT NOT NULL,
 seed_type TEXT NOT NULL,
 growth INT NOT NULL DEFAULT 0,
 planted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 harvested_at TIMESTAMPTZ,
 last_water_on DATE, last_sun_on DATE, last_fert_on DATE
);
CREATE UNIQUE INDEX IF NOT EXISTS garden_active_slot_idx ON garden_plants(student_id, slot) WHERE harvested_at IS NULL;
CREATE TABLE IF NOT EXISTS garden_harvests (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
 seed_type TEXT NOT NULL,
 praise TEXT NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS garden_harvests_student_idx ON garden_harvests(student_id, seed_type);

-- v14: 지붕 색 번호, 포인트 메모/확인 표시, 상점(숲 분위기 구매), 집 내부(방)
ALTER TABLE students ADD COLUMN IF NOT EXISTS roof_index INT;
UPDATE students s SET roof_index = t.rn FROM (SELECT id, (ROW_NUMBER() OVER (PARTITION BY classroom_id ORDER BY created_at, id) - 1) AS rn FROM students) t WHERE s.id = t.id AND s.roof_index IS NULL;
ALTER TABLE point_ledger ADD COLUMN IF NOT EXISTS note TEXT;
ALTER TABLE point_ledger ADD COLUMN IF NOT EXISTS seen_at TIMESTAMPTZ;
CREATE TABLE IF NOT EXISTS shop_unlocks (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
 kind TEXT NOT NULL,
 key TEXT NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 UNIQUE(student_id, kind, key)
);
CREATE TABLE IF NOT EXISTS house_rooms (
 student_id UUID PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
 layout JSONB NOT NULL DEFAULT '[]'::jsonb,
 wall_color TEXT NOT NULL DEFAULT 'sage',
 floor_color TEXT NOT NULL DEFAULT 'oak',
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 방 바닥 무늬(마루·타일·체크·민무늬)
ALTER TABLE house_rooms ADD COLUMN IF NOT EXISTS floor_pattern TEXT NOT NULL DEFAULT 'plank';
