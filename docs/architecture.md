# Arquitetura do PokéStudy

## Fluxo funcional

```text
Browser React/Vite
  ├─ cadastro, login e perfil ───────────→ FastAPI ──→ PostgreSQL/Neon
  ├─ estado acadêmico autenticado (GET/PUT) → FastAPI ──→ tabelas relacionais
  └─ geração de atividade ───────────────→ FastAPI ──→ Google Gemini
```

O browser não recebe `DATABASE_URL`, `JWT_SECRET_KEY` ou `GEMINI_API_KEY`.
O backend autentica recursos privados com bearer access token; o refresh token
fica em cookie `HttpOnly` e seu hash é persistido na tabela `auth_sessions`.

## Camadas presentes no repositório

- `app/api/v1/endpoints`: rotas HTTP, autenticação e sessões.
- `app/schemas`: validação Pydantic dos payloads e respostas.
- `app/models`: entidades SQLAlchemy e chaves estrangeiras.
- `app/core`: configurações, conexão com banco, segurança e erros.
- `app/integrations/activity_generator.py`: Gemini/Ollama e validação da resposta.
- `migrations/versions`: histórico de criação e evolução do schema.

## Persistência e consistência

O frontend publica alterações em `/api/v1/study-state`. O backend valida IDs e
relacionamentos, substitui atomicamente os registros daquele usuário e recompõe
a resposta por consultas SQL entre as entidades. Uma conta não pode ler dados de
outra; falhas de validação ou SQL desfazem a transação.

A migration `0004_normalize_academic_data` cria as tabelas normalizadas e copia
disciplinas, conteúdos, atividades e questões existentes da coluna JSON. XP,
histórico e companheiro continuam no registro de estado auxiliar. A migration
tem teste de backfill com banco temporário e dados fictícios.

## Saúde

- `GET /health`: processo FastAPI respondendo.
- `GET /health/ready`: processo e conexão SQL disponíveis.
- `GET /api/v1/health/ready`: readiness no prefixo exposto pelo rewrite Vercel.
- `GET /api/v1/status`: status do namespace da API.
