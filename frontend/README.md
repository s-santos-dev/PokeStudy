# PokéStudy — frontend

Aplicação React para estudantes organizarem disciplinas e materiais, gerarem
questões pelo backend Gemini e acompanharem XP e evolução do Pokémon. O estado
de estudo é hidratado e sincronizado com a API autenticada; `localStorage` é um
cache do navegador, não a fonte principal do progresso.

## Stack

React 18, TypeScript, Vite, Tailwind CSS, React Router, Zustand, TanStack Query,
React Hook Form, Zod e Lucide.

## Fluxos

- `/`: apresentação pública e prévia interativa.
- `/register`, `/login`, `/onboarding`: conta e seleção do Pokémon inicial.
- `/app/dashboard`, `/app/subjects`, `/app/subjects/:subjectId`: painel, disciplinas e materiais.
- `/app/activities/new`, `/app/activities/:activityId/play`, `/app/activities/:activityId/result`: gerar, responder e revisar atividades.
- `/app/profile`: perfil, XP e evolução.

## Executar

```powershell
npm install
Copy-Item .env.example .env.local
# Em desenvolvimento, .env.example usa http://localhost:8000 como backend.
npm run dev
```

Configure e execute o backend conforme [`../backend/README.md`](../backend/README.md).
`VITE_API_BASE_URL` aponta para a API e é pública; nunca coloque chaves ou URLs
com senhas neste arquivo. Gere a versão de produção com `npm run build`.

## IA e privacidade

O frontend envia ao backend o material selecionado para geração. O backend envia
o conteúdo ao provedor Gemini. Evite dados pessoais ou confidenciais; revise as
respostas porque a IA pode errar. A chave Gemini existe somente no backend.

Arquivos PDF são validados e têm metadados associados ao material, mas não têm
extração automática de texto. Informe um resumo ou ementa para gerar questões.

## XP e acessibilidade

Nível máximo 100; segunda forma no nível 5 (700 XP), forma final no nível 10
(2.700 XP). Formulários associam labels e erros; controles têm estado selecionado
sem depender só da cor, foco visível, modal com contenção de foco e suporte a
Escape, além de respeito a `prefers-reduced-motion`.
