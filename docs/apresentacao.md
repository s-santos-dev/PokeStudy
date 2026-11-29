# Roteiro de apresentação — 8 a 10 minutos

Use uma conta e conteúdo **fictícios**. Antes de apresentar, confirme a readiness
da API, acesse o ambiente de produção, deixe o roteiro e o banco abertos em abas
separadas e confira a cota Gemini. Não use material confidencial.

| Tempo | Demonstração | O que explicar |
| --- | --- | --- |
| 0:00–1:00 | Landing page e problema | Como o sistema transforma material da disciplina em prática guiada. |
| 1:00–2:00 | Cadastro/login e dashboard | API protege a conta e o painel começa vazio para novos estudantes. |
| 2:00–3:30 | Criar disciplina e material; atualizar a página | GET/PUT autenticados, tabelas relacionais e persistência depois do F5. |
| 3:30–5:00 | Gerar uma atividade real, responder uma questão | React envia conteúdo à API; a chave Gemini fica no servidor; saída precisa revisão. |
| 5:00–6:00 | Resultado e XP | Correção, XP por resposta, bônus, níveis e evolução em 5/10. |
| 6:00–7:30 | Diagrama, migration e SQL JOIN | Mostre as FKs, consultas e índice; execute EXPLAIN em banco de demonstração. |
| 7:30–8:30 | GitHub, build, testes e Vercel | Mostre commits reais da equipe, testes e `/api/v1/health/ready`. |
| 8:30–10:00 | Perguntas | Cada integrante responde pela parte que implementou. |

## Demonstração do CRUD e do banco

1. Registre uma disciplina e um material fictícios.
2. Atualize a página. Confirme que ambos permanecem no sistema.
3. No Neon de demonstração, execute as duas consultas em
   [`sql/consultas.sql`](./sql/consultas.sql); explique a junção e o filtro.
4. Apresente a saída real de `EXPLAIN (ANALYZE, BUFFERS)` antes/depois de criar
   o índice em um banco de teste. Guarde capturas legíveis com legendas.

## Demonstração da IA

1. Informe um resumo acadêmico inventado e sem dados pessoais.
2. Gere de 3 a 6 questões e mostre o estado de carregamento.
3. Responda uma questão e apresente a explicação.
4. Explique que o material passa pelo backend e chega ao Gemini, que usa cota e
   pode cometer erros. Não mostre a chave no vídeo ou nas capturas.

## Checklist da equipe antes da defesa

- [ ] Substituir a seção da equipe no README pelos nomes reais e contribuições.
- [ ] Cada integrante publicar commits próprios e explicar seu trabalho.
- [ ] Aplicar a migration ao banco de produção e confirmar `/api/v1/health/ready`.
- [ ] Testar login, cadastro com uma conta fictícia, persistência, CRUD e Gemini.
- [ ] Produzir resultados verdadeiros de EXPLAIN e capturas com legenda.
- [ ] Abrir o deploy em desktop e celular; navegar com teclado e conferir foco.
- [ ] Ensaiar para caber em 8–10 minutos.
