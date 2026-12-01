# PokéStudy — Plataforma acadêmica gamificada

O **PokéStudy** ajuda estudantes a organizar disciplinas e materiais, gerar questões com IA a partir do próprio conteúdo, praticar com correção explicada e acompanhar o progresso de estudos com XP e um Pokémon companheiro.

## Autoria

Projeto integrador individual desenvolvido por **Simão Santos**. O histórico do Git registra as alterações feitas pelo autor; não há integrantes ou contribuições fictícias.

## O que funciona

- React/TypeScript com landing page, cadastro/login, onboarding, dashboard, disciplinas, materiais, atividades e perfil.
- API FastAPI com autenticação, renovação/revogação de sessão e sincronização autenticada do estado.
- Gemini em nuvem para gerar questões contextualizadas. `GEMINI_API_KEY` fica somente no backend; o material selecionado é enviado ao provedor.
- PostgreSQL/Neon para contas, sessões, disciplinas, conteúdos, atividades, questões e metadados de XP/companheiro.
- Migração Alembic `0004_normalize_academic_data` move as disciplinas, conteúdos e atividades existentes da coluna JSON para entidades relacionadas; XP, histórico e companheiro são preservados.
- A progressão vai até o nível 100. A segunda forma desbloqueia no nível 5 (700 XP) e a forma final no nível 10 (2.700 XP).

## Acesso público

- **Aplicação:** [PokéStudy na Vercel](https://zippy-tuba-m3k1jlx-s-santos-devs-projects.vercel.app/)
- **Saúde da API e conexão com o banco:** [health check](https://zippy-tuba-m3k1jlx-s-santos-devs-projects.vercel.app/api/v1/health/ready)

## Arquitetura

```text
React/Vite (Vercel) → FastAPI (Vercel) → PostgreSQL (Neon)
                                  └────→ Google Gemini
```

O browser não se conecta diretamente ao banco nem recebe a chave Gemini. Consulte o [relatório técnico completo](./docs/relatorio-tecnico.md), [diagrama e modelo relacional](./docs/database.md), [consultas SQL](./docs/sql/consultas.sql), [guia de apresentação](./docs/apresentacao.md) e [matriz do edital](./docs/relatorio-edital.md).

## Executar localmente

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
Copy-Item .env.example .env
# Preencha DATABASE_URL, JWT_SECRET_KEY e GEMINI_API_KEY em backend/.env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### Frontend

```powershell
cd frontend
npm install
# VITE_API_BASE_URL=http://localhost:8000 está documentado em .env.example
npm run dev
```

Configure `VITE_API_BASE_URL` antes do build quando a API estiver em outro host. Para produção, configure também `CORS_ORIGINS`, `APP_ENV=production`, `DATABASE_URL`, uma `JWT_SECRET_KEY` aleatória com 32 ou mais caracteres e `GEMINI_API_KEY` no ambiente do backend. A geração Gemini tem timeout máximo de 55 segundos. Nunca publique valores de segredo.

## Testes e verificações

```powershell
# Backend — testes HTTP com SQLite isolado e regressão da migration
cd backend
.\.venv\Scripts\python.exe -m pytest

# Frontend — TypeScript e build de produção
cd ..\frontend
npm run build
```

A API fornece `GET /api/v1/status` e `GET /api/v1/health/ready`. O primeiro verifica a aplicação; o segundo também executa uma consulta de conectividade ao banco.

## Limitações conhecidas

- PDFs têm metadados validados, mas seu texto não é extraído automaticamente. Use um resumo/anotação como material para geração.
- Questões geradas por IA podem conter erros e devem ser revisadas.
- O roteiro do edital exige evidência real de `EXPLAIN` antes/depois no banco usado na apresentação; siga [consultas SQL](./docs/sql/consultas.sql), salve a saída e não declare ganho de desempenho sem medi-lo.
- A geração válida do Gemini e o EXPLAIN antes/depois no Neon ainda precisam de suas evidências finais. Consulte `docs/evidencias/README.md` para o estado atualizado de cada item.

## Publicação

O repositório GitHub está conectado à Vercel; alterações enviadas à branch `main` iniciam uma publicação. A implantação atual usa o serviço serverless definido em `vercel.toml` e não executa automaticamente as migrations Alembic. Antes de publicar uma alteração de schema, configure `DATABASE_URL` no terminal e aplique `alembic upgrade head` a partir da pasta `backend`. A migration `0004_normalize_academic_data` já foi aplicada no Neon de produção. Depois de alterar variáveis na Vercel, faça um novo deployment e confira o [health check](https://zippy-tuba-m3k1jlx-s-santos-devs-projects.vercel.app/api/v1/health/ready).
