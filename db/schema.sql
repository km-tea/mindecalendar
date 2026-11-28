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
