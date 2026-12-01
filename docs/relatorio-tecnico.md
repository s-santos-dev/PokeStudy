# Relatório técnico da aplicação — PokéStudy

**Data:** 1º de dezembro de 2026  
**Projeto:** PokéStudy — plataforma acadêmica gamificada  
**Autoria:** projeto individual de Simão Santos  
**Aplicação publicada:** [PokéStudy na Vercel](https://zippy-tuba-m3k1jlx-s-santos-devs-projects.vercel.app/)  
**Repositório:** [s-santos-dev/PokeStudy](https://github.com/s-santos-dev/PokeStudy)

## 1. Resumo

O PokéStudy permite que estudantes organizem disciplinas e materiais de estudo,
gerem atividades a partir desse conteúdo e acompanhem desempenho por meio de
XP, níveis e evolução de um Pokémon companheiro. A aplicação combina um
frontend React, uma API FastAPI, um banco PostgreSQL no Neon e geração de
questões pelo Google Gemini.

O fluxo principal — cadastro, autenticação, organização acadêmica e
persistência — está implementado. A API de produção respondeu ao health check
com o banco conectado na verificação registrada. A suíte backend documentada
teve 13 testes aprovados, e o build do frontend foi concluído. Ainda faltam
algumas evidências finais do edital, detalhadas na seção 11; elas não são
apresentadas aqui como funcionalidades comprovadas.

## 2. Objetivo e escopo

O sistema transforma materiais e anotações em prática ativa. A pessoa usuária
pode criar uma conta, escolher um Pokémon inicial, cadastrar disciplinas e
conteúdos, configurar atividades, responder questões e revisar o resultado.
O progresso acadêmico fica associado à conta autenticada.

O escopo inclui cadastro/login, perfil, disciplinas, conteúdos, atividades,
questões, persistência relacional, gamificação e integração com IA. Arquivos PDF
podem ter metadados associados, mas a aplicação não extrai automaticamente o
texto do arquivo para compor questões; nesse caso, deve-se informar um resumo ou
anotação textual.

## 3. Arquitetura

```mermaid
flowchart LR
    U[Estudante no navegador] --> F[Frontend React e TypeScript]
    F -->|REST e sessão| A[API FastAPI]
    A -->|SQLAlchemy e psycopg| D[(PostgreSQL no Neon)]
    A -->|Geração de questões| G[Google Gemini]
    A -. desenvolvimento local .-> O[Ollama]
    V[Vercel] -. hospeda .-> F
    V -. hospeda .-> A
```

O frontend e a API são publicados na Vercel. A API lê e grava no PostgreSQL do
Neon e envia ao Gemini o material selecionado para geração. O Ollama é uma
alternativa local para desenvolvimento; a implantação usa Gemini. O navegador
não recebe a URL do banco nem a chave privada do provedor de IA.

O backend é organizado em rotas, schemas Pydantic, modelos SQLAlchemy,
configurações/segurança e integrações. Alembic versiona o schema. Os contratos
principais e a arquitetura detalhada estão em
[`api-contracts.md`](./api-contracts.md) e
[`architecture.md`](./architecture.md).

## 4. Funcionalidades e fluxos

1. **Conta:** cadastro e login criam uma sessão; uma conta nova começa no nível
   1, sem XP e sem disciplinas.
2. **Onboarding e perfil:** seleção do Pokémon inicial e edição de informações
   de perfil.
3. **Organização acadêmica:** criação e edição de disciplinas e materiais com
   título, texto, tópicos e metadados de arquivo.
4. **Atividades:** configuração de quantidade, dificuldade e formato de
   questão; geração pela API; execução das questões e revisão de resultados.
5. **Progresso:** respostas corretas concedem XP, a atividade pode conceder
   bônus de conclusão e o companheiro evolui conforme o nível.
6. **Sincronização:** o cliente envia o estado acadêmico autenticado à API; a
   API valida as referências e grava os dados em tabelas relacionais.

## 5. Banco de dados e integridade

O modelo está normalizado para armazenar as entidades acadêmicas e suas
relações. A migration `0004_normalize_academic_data` criou as tabelas
relacionais e migrou registros legados da coluna JSON de estado. O XP, o
histórico e os metadados do Pokémon permanecem no estado auxiliar do usuário.

| Tabela | Conteúdo principal | Relações |
| --- | --- | --- |
| `users` | Conta, perfil e hash de senha | Uma conta possui sessões, estado e disciplinas |
| `auth_sessions` | Hash de refresh token, expiração e revogação | FK para `users` |
| `user_study_states` | XP, histórico e companheiro | FK/PK para `users` |
| `subjects` | Disciplinas | FK para `users` |
| `study_contents` | Materiais textuais e metadados de arquivo | FK para `subjects` |
| `study_activities` | Configuração, estado e pontuação da atividade | FK para disciplina e material |
| `activity_questions` | Enunciado, opções, resposta e resultado | FK para atividade; posição única por atividade |

As relações usam chaves estrangeiras e exclusão em cascata. Checks limitam
dificuldades, estados e tipos de questão; uma restrição unique impede posições
duplicadas dentro da mesma atividade. O backend também confere se disciplina,
material e atividade enviados pertencem às relações esperadas e à conta
autenticada.

O diagrama ER completo em Mermaid está em [`database.md`](./database.md). A
migration de normalização tem um teste de backfill com dados fictícios em banco
temporário. A revisão 0004 foi aplicada no Neon de produção; a conexão está
registrada em [`evidencias/E6-validacao-producao.txt`](./evidencias/E6-validacao-producao.txt).

## 6. API e autenticação

As rotas estão sob `/api/v1`:

| Rota | Uso |
| --- | --- |
| `POST /auth/register`, `POST /auth/login` | Cadastro e início de sessão |
| `POST /auth/refresh`, `POST /auth/logout` | Renovação/rotação e revogação da sessão |
| `GET/PATCH /auth/me`, `POST /auth/password` | Perfil e troca de senha |
| `GET/PUT /study-state` | Leitura e gravação do progresso acadêmico autenticado |
| `POST /activities/generate` | Geração de atividade pela IA configurada no servidor |
| `GET /health`, `GET /health/ready` | Liveness e readiness na raiz do serviço |
| `GET /api/v1/status`, `GET /api/v1/health/ready` | Status do namespace e readiness no caminho publicado pela Vercel |

As senhas são armazenadas com Argon2id. O access token JWT dura 30 minutos; o
refresh token é entregue em cookie `HttpOnly`, rotacionado ao renovar e
persistido no banco somente como hash. A troca de senha invalida as sessões. A
API valida os dados recebidos com Pydantic, e o estado de um usuário não pode
ser lido ou sobrescrito por outra conta.

O endpoint de readiness publicado em
[`/api/v1/health/ready`](https://zippy-tuba-m3k1jlx-s-santos-devs-projects.vercel.app/api/v1/health/ready)
verifica a conexão SQL e retorna estado da API e do banco.

## 7. Integração de IA

O provedor padrão de produção é o Gemini, modelo `gemini-3.1-flash-lite`. O
backend monta um prompt com disciplina, título, tópicos, dificuldade, formato e
texto do material. A resposta é solicitada em JSON, validada pelo schema da
aplicação e conferida quanto à quantidade, dificuldade e tipo de questão.
Quando a resposta estruturada é inválida, há uma tentativa de reparo antes de
retornar erro.

`GEMINI_API_KEY` (ou o alias de compatibilidade `AI_API_KEY`) fica apenas no
ambiente do backend/Vercel. A chamada usa raciocínio mínimo e timeout limitado a
55 segundos. A requisição transmite ao provedor o texto selecionado pelo
estudante; por isso, materiais pessoais ou confidenciais não devem ser usados.
Conteúdo gerado por IA pode conter erros e deve ser revisado.

O backend também mantém suporte ao Ollama para execução local. Isso não torna a
implantação independente do provedor em nuvem: o ambiente publicado está
configurado para Gemini.

## 8. Gamificação

- O nível máximo é 100.
- XP por resposta correta: Fácil `10 + (nível − 1)`, Médio `20 + (nível − 1)` e
  Difícil `30 + (nível − 1)`.
- Uma atividade concluída concede bônus de 20 XP.
- Médio é desbloqueado no nível 21; Difícil, no nível 61.
- A segunda forma evolutiva é desbloqueada no nível 5 (700 XP); a forma final,
  no nível 10 (2.700 XP).
- A função de progressão aplica a fórmula `25 × (nível − 1) × (nível + 2)` para
  o XP mínimo de cada nível a partir do nível 2; ao atingir o nível 100, a
  progressão fica limitada ao nível máximo.

As regras estão implementadas em
[`frontend/src/utils/gamification.ts`](../frontend/src/utils/gamification.ts).

## 9. SQL, índices e análise de consulta

O arquivo [`sql/consultas.sql`](./sql/consultas.sql) inclui um JOIN entre
disciplinas, materiais e atividades e uma consulta de atividades recentes por
disciplina. O JOIN tem uma captura com resultado real em `evidencias/E3.jpeg`;
as relações/FKs estão registradas em `evidencias/E3.1.jpeg`. Os parâmetros
`:user_id` e `:subject_id` devem ser substituídos por IDs de contas fictícias ao
executar no editor SQL.

A consulta por disciplina filtra `study_activities.subject_id`, ordena por
`created_at DESC` e limita o resultado. O índice
`ix_study_activities_subject_created` cobre `(subject_id, created_at)` e está
presente no Neon. O PostgreSQL pode percorrê-lo em sentido inverso para atender
à ordenação descendente.

Há uma possível redundância a revisar em `activity_questions`: a restrição
unique em `(activity_id, position)` cria um índice para garantir unicidade, e o
modelo também declara `ix_activity_questions_activity_position` com as mesmas
colunas. A remoção do índice redundante deve ser feita por migration própria
após confirmar que não há outro requisito de consulta para ele.

Há planos antes/depois em `evidencias/E4-plano-antes.txt` e
`evidencias/E4-plano-depois.txt`, além das capturas `E4-explain-antes.jpeg` e
`E4-explain-depois.jpeg`. Eles foram medidos localmente no PostgreSQL 18.3 com
400 mil registros fictícios: o plano antes usou varredura sequencial paralela e
ordenação, com 161,483 ms; depois usou `Index Scan Backward`, com 0,185 ms nessa
execução. **Essa comparação é local e ilustrativa, não um benchmark do Neon.**
O plano antes/depois no Neon continua pendente. Não se deve remover o índice da
base de produção para criar a comparação.

## 10. Implantação e operação

- **Frontend e API:** Vercel, conforme `vercel.toml`.
- **Banco:** PostgreSQL gerenciado no Neon.
- **IA de produção:** Google Gemini.
- **Repositório e entrega:** branch `main` do GitHub conectada à Vercel.
- **Migrações:** a implantação serverless atual não aplica Alembic
  automaticamente. A revisão 0004 já foi aplicada em produção; mudanças futuras
  de schema devem ser preparadas e aplicadas de forma controlada antes do deploy.
- **Variáveis de backend:** `DATABASE_URL`, `JWT_SECRET_KEY`, `CORS_ORIGINS`,
  `APP_ENV`, `GEMINI_API_KEY`, `AI_PROVIDER`, `AI_MODEL` e configurações de IA.
  `VITE_API_BASE_URL` é pública e usada pelo build do frontend; nunca deve
  conter chave privada.

## 11. Testes, evidências e limites

| Item | Verificação/evidência | Estado e limite |
| --- | --- | --- |
| E1 — Repositório/autoria | `evidencias/E1.png` e histórico Git | Projeto individual. A captura é anterior à atualização das mensagens e da branch; convém substituí-la por captura atual antes da apresentação. |
| E2 — Persistência | Capturas de conta fictícia, criação e recarga em `evidencias/E2-*` | A disciplina/material permaneceram após recarregar. Verificação pela interface, sem consulta SQL direta no Neon; os dados fictícios de demonstração continuam na base de produção. |
| E3 — Integridade/JOIN | `evidencias/E3.1.jpeg` e `evidencias/E3.jpeg` | Sete FKs listadas e resultado de JOIN com quatro linhas. |
| E4 — Índice/EXPLAIN | `evidencias/E4*` | Índice confirmado no Neon e comparação local reproduzível preservada. Falta EXPLAIN antes/depois no Neon. |
| E5 — IA real | `evidencias/E5-entrada-gemini-real.jpeg` | A entrada e os parâmetros foram registrados. A chamada anterior terminou com 503 ao atingir o antigo timeout do backend; isso não provou falha do Gemini. A correção limita a 55 s, mas ainda falta captura de uma resposta válida após ela. |
| E6 — Produção/responsividade | `evidencias/E6-*` | Health check público retornou `ready` e `database: connected`; a página foi inspecionada em viewport de 390 px sem overflow horizontal. O registro móvel está em texto; falta screenshot móvel do domínio publicado. |
| E7 — Qualidade | `evidencias/E7-backend-testes.txt` e `E7-build-frontend.txt` | Pytest: 13 passaram e 3 avisos. Build TypeScript/Vite passou; Vite avisou que o chunk JavaScript minificado tem 504,74 kB. Não há captura de CI anexada. |

Além das pendências de evidência, o store do frontend persiste estado no
navegador e o backend mantém a cópia relacional. A API grava snapshots completos
em transação; atualizações simultâneas de dispositivos diferentes podem
resultar em política de última gravação vencedora, pois não há controle de
versão otimista descrito no contrato.

## 12. Conclusão

O PokéStudy tem arquitetura full stack, autenticação, persistência relacional,
geração de questões integrada ao backend e progressão gamificada. O sistema foi
publicado e o banco Neon respondeu ao health check registrado. Os testes
backend e o build frontend documentados passaram.

Para fechar a apresentação com evidências completas, ainda é necessário obter
uma saída Gemini válida após a correção, produzir planos antes/depois em uma
base Neon de demonstração, salvar uma captura móvel do domínio publicado e
atualizar a captura E1 do repositório. A matriz detalhada continua em
[`relatorio-edital.md`](./relatorio-edital.md) e o catálogo de imagens em
[`evidencias/README.md`](./evidencias/README.md).
