# Índice de evidências do projeto integrador

As evidências abaixo correspondem aos arquivos existentes nesta pasta. O índice
separa comprovação observada de limitações; não apresenta falhas como sucesso.

## Checklist E1–E7

| Item | Arquivos | O que comprovam | Pendência / limite |
| --- | --- | --- | --- |
| E1 — Repositório e equipe | `E1.png` | Repositório e estrutura do projeto. | O histórico consultado tem commits atribuídos somente a `S-santos-dev`. Não prova contribuições reais dos demais integrantes; cada pessoa precisa registrar e explicar seu próprio trabalho. |
| E2 — Conta e persistência | `E2-login-redigido.png`, `E2-cadastro-redigido.png`, `E2-conta-inicial-banco.jpeg`, `E2-apos-recarregar.jpeg`, `E2-disciplina-salva.jpeg`, `E2-disciplina-apos-recarregar.jpeg` | Telas de login/cadastro com dados pessoais ocultos; conta fictícia iniciou no nível 1, 0 XP e sem disciplinas; após criar uma disciplina e recarregar a página, ela continuou no sistema. | A persistência foi verificada pela interface e indicador de sincronização, não por consulta direta no Neon. A conta, disciplina e conteúdo fictícios criados para esta prova continuam no banco de produção. |
| E3 — Integridade e SQL | `E3.1.jpeg`, `E3.jpeg` | Sete FKs e resultado real de JOIN, com disciplina, conteúdo, atividade e quantidade de questões. | Registros de demonstração visíveis; contextualizar como dados de teste. |
| E4 — Índice e plano | `E4.jpeg`, `E4-explain-antes.jpeg`, `E4-explain-depois.jpeg`, `E4-plano-antes.txt`, `E4-plano-depois.txt`, consultas `.sql` e `E4-explain-demo.sql` | Índice existente no Neon. Em PostgreSQL local, com 400 mil linhas fictícias, a consulta antes usou varredura sequencial e sort; após o índice usou `Index Scan Backward`. O tempo registrado caiu de 161,483 ms para 0,185 ms nesta execução. | A comparação é um experimento local ilustrativo, não plano nem benchmark do Neon. Para evidência estritamente de produção, ainda falta rodar a consulta antes/depois no Neon e capturar os dois planos. |
| E5 — IA real | `E5-entrada-gemini-real.jpeg`, `E5 (1).jpeg`, `E5 (2).jpeg` | A captura nova mostra a entrada real no app e as opções enviadas ao endpoint Gemini. As imagens antigas mostram uma tela de atividade, mas não provam que aquela saída veio de chamada real ao provedor. | **Pendente:** a tentativa anterior devolveu HTTP 503 após 180,536 s, coincidindo com o timeout do backend; os logs não provam um 503 do Gemini. O timeout foi reduzido a 55 s e o raciocínio mínimo foi ativado. Após publicar, falta uma geração real válida e captura da saída. |
| E6 — Produção, celular e estado | `E6-producao-desktop.jpeg`, `E6-celular-responsivo.png`, `E6-validacao-producao.txt`, `E6.jpeg`, `E6-api-pronta-limpa.png`, `E6-api-pronta.jpeg` | Deploy de produção `28ad8d6` está Ready; domínio público e endpoint de saúde conferidos; endpoint reporta `ready` e banco `connected`. A página pública foi inspecionada em viewport de 390 px e a largura do documento ficou em 382 px, sem rolagem horizontal. | A captura PNG de 390 px existente foi feita no preview local; a verificação do domínio publicado em 390 px está registrada em texto, sem captura de tela salva. A captura móvel antiga autenticada mostra conta de nível 100 e URL incompleta. A demonstração da landing usa dados simulados. |
| E7 — Qualidade | `E7-backend-testes.txt`, `E7-build-frontend.txt`, `../relatorio-edital.md` | `pytest`: 13 testes passaram (3 avisos). `npm run build`: TypeScript e build Vite passaram; há aviso de chunk JavaScript acima de 500 kB. | Não foi anexada captura do CI. Os logs textuais estão preservados. |

## Respostas objetivas

- **As relações/FKs estão visíveis?** Sim: `E3.1.jpeg` lista sete chaves estrangeiras e as tabelas/colunas referenciadas.
- **O JOIN retorna dados?** Sim: `E3.jpeg` mostra quatro linhas de resultado real.
- **O índice foi criado?** Sim: `E4.jpeg` mostra `ix_study_activities_subject_created` no banco de produção.
- **Há EXPLAIN antes/depois?** Sim, para a demonstração local fictícia, com SQL e saídas preservadas. Isso não substitui EXPLAIN no Neon.
- **A chamada Gemini foi comprovada com saída válida?** Não. A função anterior ultrapassou o timeout de 180 s e devolveu 503; falta uma saída capturada após a correção.
- **Produção e responsividade estão documentadas?** Sim, com limites: domínio e endpoint saudáveis foram confirmados; a versão publicada foi inspecionada a 390 px e não tem overflow horizontal. O resultado da inspeção está registrado em `E6-validacao-producao.txt`; não foi salva uma captura de tela móvel do domínio.

## Integridade e privacidade

Os dados de demonstração criados no teste são fictícios, mas estão armazenados no
banco de produção e devem ser removidos depois da apresentação, se não forem mais
necessários. Não inclua senhas, tokens, connection strings ou material privado.
As capturas de login/cadastro mantidas aqui estão redigidas; cópias redundantes
com dados preenchidos foram removidas.

O edital em PDF nesta pasta é apenas referência para o checklist, não prova de
execução.
