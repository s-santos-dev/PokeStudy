-- PokéStudy / PostgreSQL
-- Use apenas uma base de demonstração e IDs de cadastros fictícios.

-- 1) JOIN: progresso acadêmico por disciplina; demonstra as FKs
-- subjects -> study_contents -> study_activities.
SELECT
    s.id AS subject_id,
    s.name AS disciplina,
    COUNT(DISTINCT c.id) AS materiais,
    COUNT(DISTINCT a.id) AS atividades,
    COALESCE(SUM(a.xp_earned), 0) AS xp_em_atividades
FROM subjects AS s
LEFT JOIN study_contents AS c ON c.subject_id = s.id
LEFT JOIN study_activities AS a
       ON a.subject_id = s.id
      AND a.content_id = c.id
WHERE s.user_id = :user_id
GROUP BY s.id, s.name
ORDER BY s.name;

-- 2) Filtro + ordenação: últimas atividades de uma disciplina.
SELECT id, title, status, difficulty, correct_count, total_questions,
       xp_earned, created_at
FROM study_activities
WHERE subject_id = :subject_id
ORDER BY created_at DESC
LIMIT 20;

-- 3) Medir a consulta 2 antes do índice em uma cópia de demonstração.
-- A migration já cria o índice em produção; não o remova do banco de produção
-- só para obter a comparação.
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, title, status, difficulty, correct_count, total_questions,
       xp_earned, created_at
FROM study_activities
WHERE subject_id = 'id-ficticio'
ORDER BY created_at DESC
LIMIT 20;

-- 4) O índice criado pela migration favorece o filtro e a ordenação acima.
CREATE INDEX IF NOT EXISTS ix_study_activities_subject_created
    ON study_activities (subject_id, created_at);

-- Reexecute o mesmo plano após criar o índice e registre literalmente a saída.
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, title, status, difficulty, correct_count, total_questions,
       xp_earned, created_at
FROM study_activities
WHERE subject_id = 'id-ficticio'
ORDER BY created_at DESC
LIMIT 20;
