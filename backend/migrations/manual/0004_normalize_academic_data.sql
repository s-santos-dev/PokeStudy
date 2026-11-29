-- Manual PostgreSQL equivalent of Alembic revision 0004_normalize_academic_data.
-- Run only when alembic_version is 0003_user_study_state.
-- This script preserves the legacy JSON while copying valid records into tables.
BEGIN;

CREATE TABLE subjects (
    id VARCHAR(80) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(120) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    color VARCHAR(20) NOT NULL,
    icon VARCHAR(30) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX ix_subjects_user_created ON subjects (user_id, created_at);

CREATE TABLE study_contents (
    id VARCHAR(80) PRIMARY KEY,
    subject_id VARCHAR(80) NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    content_type VARCHAR(20) NOT NULL,
    body TEXT NOT NULL DEFAULT '',
    file_name VARCHAR(255),
    file_size_kb INTEGER,
    key_topics JSON NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX ix_study_contents_subject_created ON study_contents (subject_id, created_at);

CREATE TABLE study_activities (
    id VARCHAR(80) PRIMARY KEY,
    subject_id VARCHAR(80) NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    content_id VARCHAR(80) NOT NULL REFERENCES study_contents(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    question_format VARCHAR(30) NOT NULL,
    current_index INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'in_progress',
    correct_count INTEGER NOT NULL DEFAULT 0,
    total_questions INTEGER NOT NULL DEFAULT 0,
    xp_earned INTEGER NOT NULL DEFAULT 0,
    xp_claimed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,
    CONSTRAINT ck_activity_difficulty CHECK (difficulty IN ('easy', 'medium', 'hard')),
    CONSTRAINT ck_activity_status CHECK (status IN ('in_progress', 'completed'))
);
CREATE INDEX ix_study_activities_subject_created ON study_activities (subject_id, created_at);

CREATE TABLE activity_questions (
    id VARCHAR(80) PRIMARY KEY,
    activity_id VARCHAR(80) NOT NULL REFERENCES study_activities(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    question_type VARCHAR(30) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    prompt TEXT NOT NULL,
    options JSON,
    correct_answer TEXT NOT NULL,
    expected_keywords JSON NOT NULL,
    explanation TEXT NOT NULL,
    user_answer TEXT,
    is_correct BOOLEAN,
    xp_earned INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT uq_activity_question_position UNIQUE (activity_id, position),
    CONSTRAINT ck_question_type CHECK (question_type IN ('multiple_choice', 'true_false', 'discursive'))
);
CREATE INDEX ix_activity_questions_activity_position ON activity_questions (activity_id, position);

-- Copy only complete records with valid parent references. Keep XP/companion metadata
-- in user_study_states unchanged so existing clients retain their progress.
INSERT INTO subjects (id, user_id, name, description, color, icon, created_at)
SELECT item->>'id', legacy.user_id, left(item->>'name', 120),
       COALESCE(item->>'description', ''), COALESCE(item->>'color', 'blue'),
       COALESCE(item->>'icon', 'book'),
       COALESCE(NULLIF(item->>'createdAt', '')::timestamptz, now())
FROM user_study_states AS legacy
CROSS JOIN LATERAL jsonb_array_elements(
    CASE WHEN jsonb_typeof(legacy.state::jsonb->'subjects') = 'array'
         THEN legacy.state::jsonb->'subjects' ELSE '[]'::jsonb END
) AS entry(item)
WHERE NULLIF(item->>'id', '') IS NOT NULL AND NULLIF(item->>'name', '') IS NOT NULL;

INSERT INTO study_contents (
    id, subject_id, title, content_type, body, file_name, file_size_kb,
    key_topics, created_at, updated_at
)
SELECT item->>'id', item->>'subjectId', left(item->>'title', 200),
       COALESCE(item->>'type', 'text'), COALESCE(item->>'body', ''),
       item->>'fileName', NULLIF(item->>'fileSizeKb', '')::integer,
       COALESCE(item->'keyTopics', '[]'::jsonb)::json,
       COALESCE(NULLIF(item->>'createdAt', '')::timestamptz, now()),
       COALESCE(NULLIF(item->>'updatedAt', '')::timestamptz,
                NULLIF(item->>'createdAt', '')::timestamptz, now())
FROM user_study_states AS legacy
CROSS JOIN LATERAL jsonb_array_elements(
    CASE WHEN jsonb_typeof(legacy.state::jsonb->'contents') = 'array'
         THEN legacy.state::jsonb->'contents' ELSE '[]'::jsonb END
) AS entry(item)
JOIN subjects AS parent_subject
  ON parent_subject.id = item->>'subjectId' AND parent_subject.user_id = legacy.user_id
WHERE NULLIF(item->>'id', '') IS NOT NULL AND NULLIF(item->>'title', '') IS NOT NULL;

INSERT INTO study_activities (
    id, subject_id, content_id, title, difficulty, question_format,
    current_index, status, correct_count, total_questions, xp_earned,
    xp_claimed, created_at, completed_at
)
SELECT item->>'id', item->>'subjectId', item->>'contentId',
       left(COALESCE(NULLIF(item->>'title', ''), 'Atividade'), 200),
       CASE WHEN item->>'difficulty' IN ('easy', 'medium', 'hard')
            THEN item->>'difficulty' ELSE 'easy' END,
       COALESCE(item->>'format', 'mixed'),
       GREATEST(COALESCE(NULLIF(item->>'currentIndex', '')::integer, 0), 0),
       CASE WHEN item->>'status' IN ('completed', 'in_progress')
            THEN item->>'status' ELSE 'in_progress' END,
       GREATEST(COALESCE(NULLIF(item->>'correctCount', '')::integer, 0), 0),
       CASE WHEN jsonb_typeof(item->'questions') = 'array'
            THEN jsonb_array_length(item->'questions') ELSE 0 END,
       GREATEST(COALESCE(NULLIF(item->>'xpEarned', '')::integer, 0), 0),
       COALESCE((item->>'xpClaimed')::boolean, FALSE),
       COALESCE(NULLIF(item->>'createdAt', '')::timestamptz, now()),
       NULLIF(item->>'completedAt', '')::timestamptz
FROM user_study_states AS legacy
CROSS JOIN LATERAL jsonb_array_elements(
    CASE WHEN jsonb_typeof(legacy.state::jsonb->'activities') = 'array'
         THEN legacy.state::jsonb->'activities' ELSE '[]'::jsonb END
) AS entry(item)
JOIN subjects AS parent_subject
  ON parent_subject.id = item->>'subjectId' AND parent_subject.user_id = legacy.user_id
JOIN study_contents AS parent_content
  ON parent_content.id = item->>'contentId' AND parent_content.subject_id = parent_subject.id
WHERE NULLIF(item->>'id', '') IS NOT NULL;

INSERT INTO activity_questions (
    id, activity_id, position, question_type, difficulty, prompt, options,
    correct_answer, expected_keywords, explanation, user_answer, is_correct, xp_earned
)
SELECT question->>'id', activity.id, (question_entry.position - 1)::integer,
       CASE WHEN question->>'type' IN ('multiple_choice', 'true_false', 'discursive')
            THEN question->>'type' ELSE 'discursive' END,
       COALESCE(NULLIF(question->>'difficulty', ''), activity.difficulty),
       question->>'prompt',
       CASE WHEN question->'options' = 'null'::jsonb THEN NULL
            ELSE (question->'options')::json END,
       question->>'correctAnswer',
       COALESCE(question->'expectedKeywords', '[]'::jsonb)::json,
       COALESCE(question->>'explanation', 'Reveja o conceito estudado.'),
       question->>'userAnswer', NULLIF(question->>'isCorrect', '')::boolean,
       GREATEST(COALESCE(NULLIF(question->>'xpEarned', '')::integer, 0), 0)
FROM user_study_states AS legacy
CROSS JOIN LATERAL jsonb_array_elements(
    CASE WHEN jsonb_typeof(legacy.state::jsonb->'activities') = 'array'
         THEN legacy.state::jsonb->'activities' ELSE '[]'::jsonb END
) AS activity_entry(item)
CROSS JOIN LATERAL jsonb_array_elements(
    CASE WHEN jsonb_typeof(activity_entry.item->'questions') = 'array'
         THEN activity_entry.item->'questions' ELSE '[]'::jsonb END
) WITH ORDINALITY AS question_entry(question, position)
JOIN study_activities AS activity ON activity.id = activity_entry.item->>'id'
WHERE NULLIF(question_entry.question->>'id', '') IS NOT NULL
  AND NULLIF(question_entry.question->>'prompt', '') IS NOT NULL
  AND NULLIF(question_entry.question->>'correctAnswer', '') IS NOT NULL;

UPDATE alembic_version
SET version_num = '0004_normalize_academic_data'
WHERE version_num = '0003_user_study_state';

COMMIT;
