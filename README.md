# PokéStudy — Plataforma Educacional Gamificada

Repositório monorepo contendo as duas aplicações independentes do **PokéStudy**:

- [`frontend/`](./frontend): Aplicação web em **React 18, TypeScript, Vite, Tailwind CSS, Zustand e TanStack Query**.
- [`backend/`](./backend): API REST em **Python 3.12+, FastAPI, SQLAlchemy 2.0, PostgreSQL, Alembic e Pytest**.
- [`docs/`](./docs): Documentação técnica de arquitetura e contratos da API.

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
