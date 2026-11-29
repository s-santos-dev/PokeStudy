# PokéStudy — Plataforma Educacional Gamificada

O **PokéStudy** é uma plataforma acadêmica gamificada voltada para estudantes universitários. O estudante organiza suas disciplinas e materiais de estudo, gera atividades interativas com IA em nuvem e evolui seu companheiro Pokémon conforme acumula pontos de experiência (XP).

> **IA de atividades:** a geração chama o backend FastAPI, que usa a API Google Gemini em nuvem por padrão. Configure `GEMINI_API_KEY` somente no backend. O Ollama continua disponível como opção de desenvolvimento local.

---

## Tecnologias Utilizadas

- **React 18** + **TypeScript**
- **Vite** (Build & Dev Server)
- **Tailwind CSS** (Design System e responsividade)
- **React Router v6** (Roteamento público, guardas de autenticação e onboarding)
- **Zustand** (Gerenciamento de estado global com middleware `persist`)
- **TanStack Query** (Orquestração assíncrona de mutações e serviços simulados)
- **React Hook Form** + **Zod** (Validação tipada de formulários)
- **Lucide React** (Iconografia consistente)

---

## Funcionalidades

1. **Landing Page Pública (`/`)**: Apresentação da proposta de valor, prévia interativa de questão, vitrine dos 3 Pokémon iniciais e acesso rápido de demonstração.
2. **Autenticação via API (`/login` e `/register`)**:
   - Cadastro e login no backend, com senha nunca persistida pelo navegador.
   - Sessão restaurada ao reabrir o app, refresh token em cookie HttpOnly e logout que revoga a sessão.
   - Perfil acadêmico sincronizado pela API e troca de senha com encerramento das outras sessões.
3. **Onboarding — Laboratório Pokémon (`/onboarding`)**:
   - Seleção entre **Charmander** (Fogo), **Squirtle** (Água) e **Bulbasaur** (Planta), com definição de apelido opcional e visualização da linha evolutiva.
4. **Dashboard Acadêmico (`/app/dashboard`)**:
   - Card do Pokémon companheiro com nível, estágio evolutivo e barra de progresso de XP.
   - Indicadores acadêmicos (total de disciplinas, atividades concluídas, taxa de acertos e XP total).
   - Listagem de disciplinas, atividades recentes e barra de ações rápidas.
5. **Gerenciamento de Disciplinas (`/app/subjects`)**:
   - CRUD completo (criar, listar, filtrar, editar e excluir) com escolha de cor e ícone temático.
6. **Conteúdos de Estudo (`/app/subjects/:subjectId`)**:
   - Cadastro, leitura, edição e exclusão de resumos, anotações e metadados de arquivos `.PDF` validados. O texto de PDFs não é extraído automaticamente.
7. **Configuração e Geração de Atividades com Gemini (`/app/activities/new`)**:
   - Seleção de disciplina, material de referência, quantidade de questões (3 a 6), dificuldade (`Fácil`, `Médio`, `Difícil`) e formato (`Múltipla Escolha`, `Verdadeiro ou Falso`, `Discursiva`, `Misto`).
8. **Resolução Interativa (`/app/activities/:activityId/play`)**:
   - Resolução passo a passo com bloqueio de avanço sem resposta, correção imediata, explicação pedagógica comentada e contabilização parcial de XP.
9. **Resultado da Atividade (`/app/activities/:activityId/result`)**:
   - Resumo de acertos, erros, percentual de aproveitamento, XP conquistado, evolução do Pokémon e gabarito comentado questão a questão.
10. **Perfil e Progressão (`/app/profile`)**:
    - Edição de dados acadêmicos, roadmap evolutivo, troca opcional de companheiro, histórico detalhado de XP e histórico de atividades.

---

## Regras do Sistema de Gamificação (`src/utils/gamification.ts`)

| Evento | Recompensa base |
| :--- | :--- |
| Questão **Fácil** correta | `+10 XP` |
| Questão **Média** correta | `+20 XP` |
| Questão **Difícil** correta | `+30 XP` |
| **Bônus de Conclusão** de Atividade | `+20 XP` |
| Resposta incorreta | `0 XP` |

Questões corretas recebem XP adicional conforme o nível atual. A curva de níveis vai até o nível 100, com exigência crescente de XP.

### Níveis e Evolução

- **Nível 1**: `0 XP` — estágio inicial (Charmander / Squirtle / Bulbasaur).
- **Nível 5**: `700 XP` — segunda forma (Charmeleon / Wartortle / Ivysaur).
- **Nível 10**: `2.700 XP` — forma final (Charizard / Blastoise / Venusaur).
- **Nível máximo**: `100` (`252.450 XP`).

Os marcos de evolução são regras do PokéStudy e não dependem de serviços externos.

---

## Como Executar o Projeto

```bash
# 1. Instalar dependências
npm install

# 2. Configurar GEMINI_API_KEY e iniciar o backend (consulte ../backend/README.md)
# Configure o banco PostgreSQL, aplique `alembic upgrade head` e mantenha a API ativa.
# Para uma API hospedada fora do localhost, defina VITE_API_BASE_URL antes do build.

# 3. Iniciar servidor de desenvolvimento
npm run dev

# 4. Gerar build de produção e validar tipagem TypeScript
npm run build
```
