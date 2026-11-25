# Arquitetura do Sistema PokéStudy

## 1. Visão Geral

O **PokéStudy** é dividido em duas aplicações desacopladas que se comunicam exclusivamente via HTTP/JSON (REST API):

1. **Frontend (`frontend/`)**: SPA construída com React, TypeScript e Vite.
2. **Backend (`backend/`)**: API REST construída com Python 3.12+ e FastAPI, utilizando PostgreSQL como banco de dados relacional.

## 2. Arquitetura em Camadas do Backend

- **API (`app/api/v1/endpoints`)**: Recebe requisições HTTP, aplica dependências de autenticação JWT e delega às camadas de serviço. Não contém consultas SQL diretas nem regras de cálculo de XP.
- **Schemas (`app/schemas`)**: Contratos estritos Pydantic v2 para validação de payloads de entrada e serialização de saída (ocultando campos sensíveis como `password_hash` e `correct_answer` antes da submissão).
- **Services (`app/services`)**: Implementam toda a lógica de domínio (autenticação, seleção e evolução de Pokémon, extração de texto de PDFs, geração e correção de atividades, motor transacional de XP).
- **Repositories (`app/repositories`)**: Isolam o acesso a dados via SQLAlchemy 2.0, garantindo filtro de propriedade (`user_id`) em todas as consultas de recursos privados.
- **Models (`app/models`)**: Mapeamento ORM declarativo SQLAlchemy 2.0 com chaves primárias UUID, índices e restrições de unicidade.
- **Integrations (`app/integrations`)**:
  - `ai/`: Interface abstrata `AIProvider` com implementação mock determinística (para testes e desenvolvimento offline) e implementação HTTP compatível com provedores LLM reais.
  - `storage/`: Armazenamento local seguro particionado por usuário para arquivos PDF enviados.
