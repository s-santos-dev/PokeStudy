# PokéStudy — Plataforma Educacional Gamificada (Frontend MVP)

O **PokéStudy** é uma plataforma acadêmica gamificada voltada para estudantes universitários. O estudante organiza suas disciplinas e materiais de estudo, gera atividades interativas com IA local e evolui seu companheiro Pokémon conforme acumula pontos de experiência (XP).

> **Escopo deste MVP:** cadastros e progresso ainda usam persistência local (`localStorage`). A geração de questões chama o backend FastAPI, que usa Ollama local. O restante do sistema funciona sem IA, mas gerar uma atividade exige backend e Ollama ativos.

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

## Funcionalidades Entregues (Fases 1 a 7)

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
   - Cadastro, leitura, edição e exclusão de resumos textuais, anotações de aula e upload demonstrativo validado de arquivos `.PDF`.
7. **Configuração e Geração de Atividades com Ollama (`/app/activities/new`)**:
   - Seleção de disciplina, material de referência, quantidade de questões (3 a 6), dificuldade (`Fácil`, `Médio`, `Difícil`) e formato (`Múltipla Escolha`, `Verdadeiro ou Falso`, `Discursiva`, `Misto`).
8. **Resolução Interativa (`/app/activities/:activityId/play`)**:
   - Resolução passo a passo com bloqueio de avanço sem resposta, correção imediata, explicação pedagógica comentada e contabilização parcial de XP.
9. **Resultado da Atividade (`/app/activities/:activityId/result`)**:
   - Resumo de acertos, erros, percentual de aproveitamento, XP conquistado, evolução do Pokémon e gabarito comentado questão a questão.
10. **Perfil e Progressão (`/app/profile`)**:
    - Edição de dados acadêmicos, roadmap dos 3 estágios evolutivos do Pokémon, troca opcional de companheiro, histórico detalhado de XP e histórico de atividades.

---

## Regras do Sistema de Gamificação (`src/utils/gamification.ts`)

| Evento | Recompensa |
| :--- | :--- |
| Questão **Fácil** correta | `+10 XP` |
| Questão **Média** correta | `+20 XP` |
| Questão **Difícil** correta | `+30 XP` |
| **Bônus de Conclusão** de Atividade | `+20 XP` |
| Resposta incorreta | `0 XP` |

### Tabela de Níveis e Evolução

- **Nível 1**: `0 XP` (Estágio Inicial: Charmander / Squirtle / Bulbasaur)
- **Nível 2**: `100 XP`
- **Nível 3**: `250 XP` (1ª Evolução: Charmeleon / Wartortle / Ivysaur)
- **Nível 4**: `450 XP`
- **Nível 5**: `700 XP` (Evolução Final: Charizard / Blastoise / Venusaur)

---

## Como Executar o Projeto

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar backend e Ollama (consulte ../backend/README.md)
# Configure o banco PostgreSQL, aplique `alembic upgrade head` e mantenha a API ativa.
# Para uma API hospedada fora do localhost, defina VITE_API_BASE_URL antes do build.

# 3. Iniciar servidor de desenvolvimento
npm run dev

# 4. Gerar build de produção e validar tipagem TypeScript
npm run build
```
