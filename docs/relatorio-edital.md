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
| SQL JOIN e filtro/ordem | Preparado | [`sql/consultas.sql`](./sql/consultas.sql). Execute e capture a saída no Neon. |
| Índice e análise EXPLAIN | Índice implementado; evidência manual pendente | Índices compostos em migration; obter EXPLAIN real antes/depois e guardar em `evidencias/`. |
| IA real, contextual e protegida | Implementado no código | Endpoint Gemini exige sessão; chave só no backend; interface informa limites/erro. Confirmar chamada real em produção. |
| README e instruções de execução | Atualizado | README raiz, front-end e backend descrevem stack, variáveis, limites e testes. |
| Inicialização/migração na Vercel | Ajustada; novo deploy pendente | Migração removida do build porque o build não conecta ao Neon. A revisão 0004 já foi aplicada no Neon; o próximo deploy publicará o código compatível com esse esquema. |
| Testes e build | Passaram localmente | 11 testes backend; build de produção frontend. |
| Histórico com integrantes diferentes | Depende da equipe | O histórico atual não prova commits de cada integrante. Cada pessoa deve registrar e explicar contribuições reais. |
| Relatório e imagens identificadas | Estrutura pronta; capturas pendentes | Use [`evidencias/README.md`](./evidencias/README.md) e salve capturas reais da defesa. |

## Resultado

O núcleo funcional e técnico foi implementado e tem testes locais. A revisão
0004 foi aplicada e validada no Neon. Ainda é necessário publicar o código
compatível e confirmar a prontidão da API em produção. Para a apresentação,
também faltam saídas reais de EXPLAIN, uma chamada Gemini validada em produção,
capturas reais do deploy e as contribuições de cada integrante. Essas evidências
dependem do ambiente e da equipe e não podem ser fabricadas por automação local.
