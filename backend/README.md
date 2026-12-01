# PokéStudy Backend (FastAPI + PostgreSQL)

API REST do **PokéStudy**, desenvolvida com Python 3.12+, FastAPI, SQLAlchemy 2.0, Alembic, Pydantic v2, Argon2 e Pytest.

---

## Estrutura de Camadas (`backend/`)

```text
backend/
├── app/
│   ├── main.py              # Entrypoint FastAPI, CORS, Health Checks (/health, /health/ready)
│   ├── api/v1/              # Roteadores e endpoints HTTP (/api/v1/*)
│   ├── core/                # Configurações (Pydantic Settings), Database, Segurança, Exceções
│   ├── models/              # Entidades SQLAlchemy 2.0
│   ├── schemas/             # Contratos Pydantic v2 (entrada e saída)
│   ├── repositories/        # Consultas e persistência no banco de dados
│   ├── services/            # Regras de negócio, gamificação (XP) e orquestração
│   ├── integrations/        # Abstrações de Provedores de IA e Storage de arquivos
│   └── utils/               # Utilitários auxiliares
├── migrations/              # Scripts de evolução de schema do Alembic
├── tests/                   # Testes automatizados com Pytest e HTTPX TestClient
├── scripts/                 # Scripts utilitários e seeds
├── Dockerfile               # Container de produção/desenvolvimento do backend
├── alembic.ini              # Configuração do Alembic
└── pyproject.toml           # Dependências e metadados do projeto Python
```

---

## Como Executar Localmente

```bash
cd backend

# 1. Criar e ativar ambiente virtual
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1

# 2. Instalar dependências e pacote de testes
pip install -e ".[dev]"

# 3. Copiar variáveis de ambiente
cp .env.example .env

# 4. Aplicar migrations no banco configurado
alembic upgrade head

# 5. Iniciar servidor FastAPI com hot-reload
uvicorn app.main:app --reload --port 8000
```

## Geração de questões com IA

O backend chama a API Google Gemini pela rota
`POST /api/v1/activities/generate`. Crie uma chave no
[Google AI Studio](https://aistudio.google.com/apikey) e configure-a no backend como
`GEMINI_API_KEY` (ou `AI_API_KEY` por compatibilidade). Os padrões são `AI_PROVIDER=gemini`,
`AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta`, `AI_MODEL=gemini-3.1-flash-lite` e
`AI_TIMEOUT_SECONDS=55`. A chamada Gemini é limitada a no máximo 55 segundos, mesmo se a variável receber um valor maior.

No Vercel, adicione `GEMINI_API_KEY` como variável secreta para Production e faça
um novo deploy. Nunca salve a chave no frontend ou no GitHub. O endpoint permanece
protegido por autenticação. O Google AI Studio oferece cota gratuita sujeita a
limites e disponibilidade; confira os termos de dados e a cota do seu projeto.

O Ollama também está disponível para desenvolvimento local: configure
`AI_PROVIDER=ollama`, `AI_BASE_URL=http://localhost:11434` e o modelo baixado no
Ollama. Com Docker Compose, use `AI_BASE_URL=http://host.docker.internal:11434`.
O texto do material vai do navegador ao backend e dali ao provedor configurado.

## Conectar a um banco Neon

Crie um projeto PostgreSQL no [Neon Console](https://console.neon.tech/), copie
a connection string com SSL habilitado e configure-a como `DATABASE_URL` no
ambiente do backend. Não versione essa URL. O backend aceita as formas
`postgres://` e `postgresql://` do Neon e seleciona o driver `psycopg` já
instalado no projeto. Para desenvolvimento local, coloque a variável em
`backend/.env`; em um host de backend, cadastre-a como variável secreta do
serviço. O frontend não deve receber `DATABASE_URL`.

As migrations criam `users`, `auth_sessions`, `user_study_states`, `subjects`,
`study_contents`, `study_activities` e `activity_questions`. A migration
`0004_normalize_academic_data` migra os registros legados da coluna JSON para
tabelas relacionadas, preservando XP, histórico e Pokémon. O endpoint autenticado
`/api/v1/study-state` valida as relações e grava cada snapshot numa transação.
O JSON de `user_study_states` mantém apenas os metadados de XP e companheiro.

No Vercel, a configuração atual do serviço serverless não executa migrations
automaticamente. Antes de uma publicação que altere o schema, configure a
`DATABASE_URL` do Neon no ambiente local e execute `alembic upgrade head` a
partir desta pasta. A migration `0004_normalize_academic_data` já foi aplicada
no banco de produção. O `Dockerfile`, quando usado fora da Vercel, executa
`alembic upgrade head` ao iniciar o contêiner.

## Autenticação

O backend oferece cadastro, login, consulta/edição do perfil, renovação e
revogação de sessão, além de troca de senha. As senhas usam Argon2id; access
tokens JWT expiram em 30 minutos e o refresh token fica em cookie `HttpOnly`,
com rotação e revogação no banco. A migration `0002_user_authentication` cria
`users` e `auth_sessions`.

Em produção, defina `APP_ENV=production`, `JWT_SECRET_KEY` com pelo menos 32
caracteres aleatórios e `CORS_ORIGINS` com a origem exata do frontend. Configure
`VITE_API_BASE_URL` no build do frontend com a URL pública da API. Não reutilize
a chave de desenvolvimento nem publique segredos no GitHub.

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc
- **Liveness Probe:** http://localhost:8000/health
- **Readiness Probe:** http://localhost:8000/health/ready
- **Readiness no rewrite do Vercel:** `/api/v1/health/ready`

---

## Executando Testes Automatizados

```bash
cd backend
python -m pytest
```

Os testes usam SQLite em memória/temporário. Cobrem autenticação, isolamento,
integridade referencial, gravação/remoção de estado e backfill da migration com
dados fictícios; não acessam Neon.
