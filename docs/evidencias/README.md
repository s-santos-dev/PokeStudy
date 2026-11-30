# Evidências do projeto integrador

Este diretório reúne o edital e as capturas obtidas no sistema/Neon. As imagens
foram fornecidas para a documentação da apresentação. Onde a captura não prova
um requisito completo, a limitação está declarada abaixo; não se deve apresentar
uma tela de configuração como se fosse uma execução real.

## Respostas aos itens de evidência

| Item | Arquivo(s) | O que a evidência responde/comprova | Limite ou complemento necessário |
| --- | --- | --- | --- |
| E1 — Repositório | `E1.png` | Mostra o projeto no GitHub e sua estrutura. | Para provar autoria coletiva, cada integrante deve ter contribuições reais identificáveis no histórico e explicar sua parte. |
| E2 — Conta e persistência | `E2-login-redigido.png`, `E2-cadastro-redigido.png` | Demonstra visualmente as telas de login e cadastro. Os campos com dados pessoais foram cobertos antes da publicação. | As telas, sozinhas, não provam cadastro bem-sucedido nem persistência após F5. Apresente uma conta fictícia, atualize a página e mostre o registro correspondente no banco sem expor dados reais. |
| E3 — Integridade e SQL | `E3.1.jpeg`, `E3.jpeg` | `E3.1` lista 7 FKs entre perguntas/atividades/conteúdos/disciplinas/usuários. `E3` mostra o resultado de um JOIN com disciplina, conteúdo, atividade e quantidade de questões (4 linhas). | A saída é uma consulta real do Neon; os dados de teste visíveis devem ser contextualizados como demonstração. |
| E4 — Índice e plano | `E4.jpeg` | Mostra os índices existentes, incluindo `ix_study_activities_subject_created`. | Ainda faltam capturas do `EXPLAIN (ANALYZE, BUFFERS)` antes e depois. A captura de plano disponível na conversa mostra varredura sequencial e ordenação; ela não prova ganho nem uso do índice. Em poucos dados, o otimizador pode preferir varredura sequencial. |
| E5 — IA real | `E5 (2).jpeg`, `E5 (1).jpeg` | `E5 (2)` mostra a entrada/configuração: disciplina/material, quantidade, dificuldade/formato e ação para gerar. `E5 (1)` mostra uma atividade com questões. | Essas imagens não comprovam que a atividade foi produzida por uma chamada real ao Gemini. Para fechar o item, gere uma atividade com material fictício e capture entrada e saída no app; não mostre tokens/chaves. |
| E6 — Produção e celular | `E6.jpeg` | Mostra o app em viewport de celular com a sessão aberta, evidenciando adaptação do layout. | A URL está parcialmente cortada e a captura não prova que a implantação esteja acessível sem autenticação do painel Vercel. Acrescente uma captura do endereço público completo aberto em desktop e celular e registre o resultado de loading/erro observado. |
| E7 — Qualidade | `../relatorio-edital.md`, histórico do GitHub | O relatório registra os 11 testes backend e o build de produção frontend que passaram na validação anterior. | Uma captura de execução do CI/testes e build ainda pode facilitar a apresentação. Não alegue resultados diferentes dos registrados no relatório. |

## Respostas objetivas para a banca

- **As relações/FKs estão visíveis?** Sim. `E3.1.jpeg` apresenta as sete relações e suas colunas referenciadas.
- **O JOIN retorna dados?** Sim. `E3.jpeg` registra quatro linhas de resultado combinando disciplina, conteúdo e atividade, além da contagem de questões.
- **O índice foi criado?** Sim. `E4.jpeg` lista o índice composto `ix_study_activities_subject_created`; isso comprova sua existência, mas não comprova melhora no plano.
- **O plano antes/depois está demonstrado?** Ainda não. É necessário capturar as saídas reais do PostgreSQL antes e depois, usando a mesma consulta e condições comparáveis.
- **A IA está demonstrada como real?** Parcialmente. Há tela de entrada e tela de atividade, mas falta vincular uma saída capturada a uma chamada real ao Gemini.
- **A produção foi comprovada?** Parcialmente. Há uma captura móvel do app; falta evidência mais clara do endereço público aberto e de sua acessibilidade sem a sessão administrativa Vercel.

## Arquivo de referência

`Projeto Integrador — Front-end + Banco de Dados + IA _ Edital e Guia.pdf` é o
edital fornecido para orientar o checklist. Ele é referência, não evidência de
execução do sistema.

## Segurança e integridade das capturas

As versões de login/cadastro publicadas aqui ocultam nome, e-mail e senha. Os
originais `E2.jpeg` e `E2 (2).jpeg`, que continham dados pessoais preenchidos,
foram mantidos apenas localmente e não devem ser enviados ao repositório público.
Não inclua tokens, senhas, connection strings ou materiais privados em novas
capturas. Use sempre contas e conteúdos fictícios na apresentação.
