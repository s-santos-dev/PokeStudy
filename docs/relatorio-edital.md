# Matriz de atendimento ao edital

Esta matriz compara o repositório com o edital fornecido. Código e testes
comprovam implementação; a defesa também exige evidência e autoria reais dos
integrantes.

| Requisito | Situação no trabalho | Evidência / ação |
| --- | --- | --- |
| React, navegação e fluxo funcional | Implementado | Landing, cadastro/login, disciplinas, materiais, atividades, perfil. |
| Responsividade e foco por teclado | Implementado e revisado | Layout fluido; estados de foco em botões, formulários e seleções. |
| Labels e associação de erros | Corrigido | `Input` e `Textarea` criam IDs, `aria-invalid` e `aria-describedby`. |
| Respeitar movimento reduzido | Corrigido | CSS remove/reduz animações em `prefers-reduced-motion`. |
| Modal acessível | Corrigido | Nome/descrição, foco inicial, contenção por Tab e fechamento por Escape. |
| Contraste da navegação | Corrigido | Sidebar escurecida para razão aproximada de 6,7:1 com texto branco. |
| Três tabelas, relações e integridade | Implementado | Mais de três entidades; FKs para conta, disciplina, conteúdo e atividade. |
| Migrar dados existentes | Aplicado e validado no Neon | Revisão `0004_normalize_academic_data`; 4 tabelas criadas, 3 disciplinas, 2 conteúdos e 1 atividade migrados; os 4 estados antigos permanecem preservados. |
| CRUD e persistência | Implementado | Snapshot GET/PUT autenticado persiste entidades relacionais em transação. |
| Isolamento e validação do backend | Implementado e testado | Rejeita referências quebradas e restringe sincronização à conta. |
| SQL JOIN e filtro/ordem | Implementado e capturado | [`sql/consultas.sql`](./sql/consultas.sql); a captura `evidencias/E3.jpeg` mostra resultado real com 4 linhas. |
| Índice e análise EXPLAIN | Índice implementado; evidência manual parcial | `evidencias/E4.jpeg` confirma o índice `ix_study_activities_subject_created`; capturas reais do plano antes/depois ainda pendentes. |
| IA real, contextual e protegida | Implementado no código; execução real pendente de comprovação | Endpoint Gemini exige sessão; chave só no backend; `evidencias/E5 (2).jpeg` mostra a entrada e `E5 (1).jpeg` uma atividade, mas ainda não vinculam a saída a uma chamada real ao provedor. |
| README e instruções de execução | Atualizado | README raiz, front-end e backend descrevem stack, variáveis, limites e testes. |
| Inicialização/migração na Vercel | Publicada e validada | Migração removida do build; revisão 0004 aplicada no Neon. Deploy `8344bb4` ficou Pronto e `/api/v1/health/ready` retornou `ready` com banco conectado. |
| Testes e build | Passaram localmente | 11 testes backend; build de produção frontend. |
| Histórico com integrantes diferentes | Depende da equipe | O histórico atual não prova commits de cada integrante. Cada pessoa deve registrar e explicar contribuições reais. |
| Relatório e imagens identificadas | Capturas parciais documentadas | [`evidencias/README.md`](./evidencias/README.md) responde aos itens E1–E7 e descreve limites e próximos complementos. |

## Resultado

O núcleo funcional e técnico foi implementado, testado e publicado. A revisão
0004 foi aplicada e validada no Neon; o deploy `8344bb4` está pronto, a API
conectou ao banco e a tela inicial foi conferida. Foram anexadas capturas do
repositório, FKs, JOIN, índice, telas de entrada/atividade e viewport móvel.
Para a apresentação, ainda faltam EXPLAIN real antes/depois, comprovação de uma
chamada Gemini em produção, captura legível da URL pública e contribuições reais
de cada integrante. Consulte o índice de evidências para não apresentar telas
parciais como prova de execução completa.
