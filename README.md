# PokéStudy — Plataforma Educacional Gamificada

Repositório monorepo contendo as duas aplicações independentes do **PokéStudy**:

- [`frontend/`](./frontend): Aplicação web em **React 18, TypeScript, Vite, Tailwind CSS, Zustand e TanStack Query**.
- [`backend/`](./backend): API REST em **Python 3.12+, FastAPI, SQLAlchemy 2.0, PostgreSQL, Alembic e Pytest**.
- [`docs/`](./docs): Documentação técnica de arquitetura e contratos da API.

O PokéStudy permite que estudantes organizem disciplinas e materiais, gerem atividades de estudo com IA Gemini e acompanhem sua progressão acadêmica com XP e um Pokémon companheiro. Os dados da conta e do estudo são persistidos pela API em PostgreSQL.

### Progressão

- A progressão vai do nível 1 ao nível 100; o nível 100 começa em **252.450 XP**.
- A segunda forma do Pokémon é desbloqueada no nível 5 (**700 XP**) e a forma final no nível 10 (**2.700 XP**).
- Os marcos evolutivos são definidos pelo PokéStudy e usam o catálogo local.

### IA em nuvem

A geração de atividades usa Gemini através do backend. Configure `GEMINI_API_KEY` no ambiente do backend; não coloque essa chave no frontend. Para detalhes de configuração, consulte [`backend/README.md`](./backend/README.md).

---

## Execução com Docker Compose (Raiz)

```bash
# Subir PostgreSQL 16 + Backend FastAPI
docker compose up -d --build

# Verificar logs do backend
docker compose logs -f backend
```

---

## Execução Independente em Desenvolvimento

### 1. Backend (`http://localhost:8000`)

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (`http://localhost:5173`)

```bash
cd frontend
npm install
npm run dev
```
