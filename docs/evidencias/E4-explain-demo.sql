CREATE TABLE study_activities (
    id bigint PRIMARY KEY,
    subject_id text NOT NULL,
    title text NOT NULL,
    status text NOT NULL,
    difficulty text NOT NULL,
    correct_count integer NOT NULL,
    total_questions integer NOT NULL,
    xp_earned integer NOT NULL,
    created_at timestamptz NOT NULL
);
INSERT INTO study_activities (id, subject_id, title, status, difficulty, correct_count, total_questions, xp_earned, created_at)
SELECT g,
       CASE WHEN g % 50 = 0 THEN 'subject-demo-01' ELSE 'subject-demo-' || lpad((g % 50)::text, 2, '0') END,
       'Atividade demonstrativa ' || g,
       'completed', 'easy', 0, 3, 0,
       TIMESTAMPTZ '2025-01-01 00:00:00+00' + (g * interval '1 second')
FROM generate_series(1, 400000) AS g;
ANALYZE study_activities;
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, title, status, difficulty, correct_count, total_questions, xp_earned, created_at
FROM study_activities
WHERE subject_id = 'subject-demo-01'
ORDER BY created_at DESC
LIMIT 20;
CREATE INDEX ix_study_activities_subject_created ON study_activities (subject_id, created_at);
ANALYZE study_activities;
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, title, status, difficulty, correct_count, total_questions, xp_earned, created_at
FROM study_activities
WHERE subject_id = 'subject-demo-01'
ORDER BY created_at DESC
LIMIT 20;
