CREATE INDEX IF NOT EXISTS ix_study_activities_subject_created ON study_activities (subject_id, created_at);
ANALYZE study_activities;
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, title, status, difficulty, correct_count, total_questions, xp_earned, created_at
FROM study_activities
WHERE subject_id = 'subject-demo-01'
ORDER BY created_at DESC
LIMIT 20;
