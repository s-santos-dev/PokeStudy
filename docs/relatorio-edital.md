# Matriz de atendimento ao edital

Esta matriz compara o repositório com o edital fornecido. Código e testes
comprovam implementação; na defesa, o autor apresenta o histórico e explica as
decisões do projeto individual.

| Requisito | Situação no trabalho | Evidência / ação |
| --- | --- | --- |
| React, navegação e fluxo funcional | Implementado | Landing, cadastro/login, disciplinas, materiais, atividades, perfil. |
| Responsividade e foco por teclado | Ajuste móvel publicado e validado em viewport 390 px; documento sem overflow horizontal | `evidencias/E6-validacao-producao.txt`; a captura PNG móvel existente ainda é do preview local. |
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
| IA real, contextual e protegida | Correção publicada; resposta real do Gemini ainda não comprovada | Endpoint exige sessão e mantém a chave no backend. A função anterior devolveu 503 após 180,536 s, coincidindo com o timeout configurado; isso não prova que o Gemini tenha respondido com 503. O backend agora limita a chamada a 55 s e pede raciocínio mínimo. `evidencias/E5-entrada-gemini-real.jpeg` registra parâmetros e material fictício; falta salvar uma saída válida do deploy atual. |
| Relatório técnico | Documentado | [`relatorio-tecnico.md`](./relatorio-tecnico.md) reúne arquitetura, modelo de dados, decisões, SQL/índice, gamificação, implantação, testes e limitações; referencia as evidências existentes e explicita as pendências. |
| README e instruções de execução | Atualizado | README raiz, front-end e backend descrevem stack, variáveis, limites e testes. |
| Inicialização/migração na Vercel | Publicada e validada | Revisão 0004 aplicada manualmente no Neon. O health check público retornou `ready` com banco conectado (`evidencias/E6-api-pronta-limpa.png`). |
| Landing responsiva em produção | Publicada e inspecionada a 390 px | Sem overflow horizontal; endpoint público responde `ready` com banco conectado. A inspeção móvel foi registrada em texto; falta apenas um screenshot do domínio nesse viewport. |
| Testes e build | Passaram nesta rodada | [`evidencias/E7-backend-testes.txt`](./evidencias/E7-backend-testes.txt): 13 testes passaram, 3 avisos. [`evidencias/E7-build-frontend.txt`](./evidencias/E7-build-frontend.txt): build de produção passou; Vite avisou que um chunk excede 500 kB. |
| Autoria e histórico | Projeto individual | O histórico registra as alterações do autor único, que explica o trabalho na apresentação. |
| Relatório e imagens identificadas | Índice atualizado; algumas provas ainda parciais | [`evidencias/README.md`](./evidencias/README.md) mapeia os arquivos realmente presentes. Imagens redundantes de cadastro/login foram removidas. |

## Resultado

O núcleo funcional e técnico foi implementado, testado e publicado. A revisão
0004 foi aplicada e validada no Neon; a implantação de produção está pronta e a API
conectou ao banco. Nesta rodada, 13 testes backend passaram e o build frontend
foi concluído. Persistência de uma conta fictícia foi verificada após reload.
O cabeçalho e o conteúdo da landing page foram ajustados, publicados e
inspecionados em viewport de 390 px sem rolagem horizontal.
O experimento EXPLAIN local demonstra o efeito do índice em dados fictícios,
mas não é uma medição de produção. A função Gemini anterior excedeu o timeout
do backend em 180 s; a saída do provedor não foi confirmada. O limite agora é
55 s e o raciocínio foi reduzido. Permanecem pendentes a saída real válida do
Gemini, o EXPLAIN antes/depois no Neon e uma captura móvel do domínio publicado.
O detalhamento está em
[`evidencias/README.md`](./evidencias/README.md).
