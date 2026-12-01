# Matriz de atendimento ao edital

Esta matriz compara o repositório com o edital fornecido. Código e testes
comprovam implementação; a defesa também exige evidência e autoria reais dos
integrantes.

| Requisito | Situação no trabalho | Evidência / ação |
| --- | --- | --- |
| React, navegação e fluxo funcional | Implementado | Landing, cadastro/login, disciplinas, materiais, atividades, perfil. |
| Responsividade e foco por teclado | Ajuste móvel da landing page implementado e build validado | Captura local de 390 px em `evidencias/E6-celular-responsivo.png`; confirmar no deploy após publicar as alterações. |
| Labels e associação de erros | Corrigido | `Input` e `Textarea` criam IDs, `aria-invalid` e `aria-describedby`. |
| Respeitar movimento reduzido | Corrigido | CSS remove/reduz animações em `prefers-reduced-motion`. |
| Modal acessível | Corrigido | Nome/descrição, foco inicial, contenção por Tab e fechamento por Escape. |
| Contraste da navegação | Corrigido | Sidebar escurecida para razão aproximada de 6,7:1 com texto branco. |
| Três tabelas, relações e integridade | Implementado | Mais de três entidades; FKs para conta, disciplina, conteúdo e atividade. |
| Migrar dados existentes | Aplicado e validado no Neon | Revisão `0004_normalize_academic_data`; 4 tabelas criadas, 3 disciplinas, 2 conteúdos e 1 atividade migrados; os 4 estados antigos permanecem preservados. |
| CRUD e persistência | Implementado e conferido na aplicação publicada | Snapshot GET/PUT autenticado persiste entidades relacionais em transação. Conta fictícia no nível 1/0 XP iniciou sem disciplinas; disciplina e conteúdo fictícios permaneceram após recarregar. A conferência foi pela interface, sem consulta SQL direta ao Neon. |
| Isolamento e validação do backend | Implementado e testado | Rejeita referências quebradas e restringe sincronização à conta. |
| SQL JOIN e filtro/ordem | Implementado e capturado | [`sql/consultas.sql`](./sql/consultas.sql); a captura `evidencias/E3.jpeg` mostra resultado real com 4 linhas. |
| Índice e análise EXPLAIN | Implementado; comparação experimental documentada | `evidencias/E4.jpeg` confirma o índice no Neon. O experimento local com 400 mil linhas fictícias passou de `Parallel Seq Scan`/sort para `Index Scan Backward`; planos, SQL e capturas estão em `evidencias/E4-*`. Não é medição do Neon; plano antes/depois em produção permanece pendente. |
| IA real, contextual e protegida | Endpoint corrigido; geração em produção após deploy pendente | Endpoint Gemini exige sessão e mantém chave no backend. A função anterior devolveu 503 após 180,536 s, igual ao timeout configurado; isso não prova que o Gemini tenha respondido com 503. O backend agora limita a chamada a 55 s e pede raciocínio mínimo. `evidencias/E5-entrada-gemini-real.jpeg` registra parâmetros e material fictício; falta uma saída válida após deploy. |
| README e instruções de execução | Atualizado | README raiz, front-end e backend descrevem stack, variáveis, limites e testes. |
| Inicialização/migração na Vercel | Publicada e validada | Migração removida do build; revisão 0004 aplicada no Neon. Deploy `8344bb4` ficou Pronto e `/api/v1/health/ready` retornou `ready` com banco conectado (`evidencias/E6-api-pronta-limpa.png`). |
| Landing responsiva em produção | Ajuste feito localmente; ainda não está no deploy capturado | Alterações de cabeçalho e quebra de conteúdo passaram no build; a evidência 390 px é do preview local. |
| Testes e build | Passaram nesta rodada | [`evidencias/E7-backend-testes.txt`](./evidencias/E7-backend-testes.txt): 13 testes passaram, 3 avisos. [`evidencias/E7-build-frontend.txt`](./evidencias/E7-build-frontend.txt): build de produção passou; Vite avisou que um chunk excede 500 kB. |
| Histórico com integrantes diferentes | Depende da equipe | O histórico atual não prova commits de cada integrante. Cada pessoa deve registrar e explicar contribuições reais. |
| Relatório e imagens identificadas | Índice atualizado; algumas provas ainda parciais | [`evidencias/README.md`](./evidencias/README.md) mapeia os arquivos realmente presentes. Imagens redundantes de cadastro/login foram removidas. |

## Resultado

O núcleo funcional e técnico foi implementado, testado e publicado. A revisão
0004 foi aplicada e validada no Neon; o deploy `8344bb4` está pronto e a API
conectou ao banco. Nesta rodada, 13 testes backend passaram e o build frontend
foi concluído. Persistência de uma conta fictícia foi verificada após reload.
O cabeçalho e o conteúdo da landing page também foram ajustados em viewport
estreita, mas a versão alterada ainda precisa ser publicada e conferida no
domínio.
O experimento EXPLAIN local demonstra o efeito do índice em dados fictícios,
mas não é uma medição de produção. A função Gemini anterior excedeu o timeout
do backend em 180 s; a saída do provedor não foi confirmada. O limite agora é
55 s e o raciocínio foi reduzido. Permanecem pendentes a saída real válida do
Gemini, o EXPLAIN antes/depois no Neon, captura móvel do deploy atualizado e
contribuições reais identificáveis de cada integrante. O detalhamento está em
[`evidencias/README.md`](./evidencias/README.md).
