# Banco de dados e relacionamentos

As entidades acadêmicas são persistidas em PostgreSQL e isoladas por usuário.
IDs são gerados no frontend; o backend valida a propriedade e os vínculos antes
de aceitar o snapshot. A migration `0004_normalize_academic_data` cria o modelo
e faz o backfill dos registros que estavam em `user_study_states.state`.

```mermaid
erDiagram
    USERS ||--o{ AUTH_SESSIONS : possui
    USERS ||--o| USER_STUDY_STATES : progresso
    USERS ||--o{ SUBJECTS : cadastra
    SUBJECTS ||--o{ STUDY_CONTENTS : organiza
    SUBJECTS ||--o{ STUDY_ACTIVITIES : recebe
    STUDY_CONTENTS ||--o{ STUDY_ACTIVITIES : referencia
    STUDY_ACTIVITIES ||--o{ ACTIVITY_QUESTIONS : contem

    USERS {
      varchar id PK
      varchar email UK
      varchar password_hash
    }
    AUTH_SESSIONS {
      varchar id PK
      varchar user_id FK
      varchar refresh_token_hash UK
      timestamptz expires_at
    }
    USER_STUDY_STATES {
      varchar user_id PK_FK
      json state "XP, histórico e companheiro"
      timestamptz updated_at
    }
    SUBJECTS {
      varchar id PK
      varchar user_id FK
      varchar name
      timestamptz created_at
    }
    STUDY_CONTENTS {
      varchar id PK
      varchar subject_id FK
      varchar title
      text body
    }
    STUDY_ACTIVITIES {
      varchar id PK
      varchar subject_id FK
      varchar content_id FK
      varchar status
      integer xp_earned
    }
    ACTIVITY_QUESTIONS {
      varchar id PK
      varchar activity_id FK
      integer position
      text prompt
    }
```

## Integridade e índices

- `subjects.user_id` restringe cada disciplina à conta proprietária.
- `study_contents.subject_id` impede material órfão.
- `study_activities.subject_id` e `content_id` vinculam a atividade à disciplina e ao material.
- `activity_questions.activity_id` vincula cada questão à atividade. A posição é única dentro da atividade.
- Checks validam dificuldade/estado/tipo e as relações usam `ON DELETE CASCADE`.
- `ix_subjects_user_created`, `ix_study_contents_subject_created`,
  `ix_study_activities_subject_created` e
  `ix_activity_questions_activity_position` atendem listagem por proprietário,
  disciplina e ordem das questões.

O script de [consultas e análise](./sql/consultas.sql) inclui um JOIN de três
entidades e um filtro/ordenação útil. Rode os `EXPLAIN (ANALYZE, BUFFERS)` num
banco de demonstração isolado antes e depois de criar o índice; guarde a saída
real em `docs/evidencias/`. Não invente números de tempo nem prometa que o plano
usará o índice quando a tabela for pequena.
