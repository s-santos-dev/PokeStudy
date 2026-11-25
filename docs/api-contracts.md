# Contratos da API REST (`/api/v1`)

## Health Checks & Sistema

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/health` | Liveness check do processo FastAPI |
| `GET` | `/health/ready` | Readiness check (valida conexão ativa com o banco de dados) |
| `GET` | `/api/v1/status` | Status operacional do namespace v1 |

## Autenticação

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Cria conta e abre sessão |
| `POST` | `/api/v1/auth/login` | Autentica, retorna access token e define cookie HttpOnly de refresh |
| `POST` | `/api/v1/auth/refresh` | Rotaciona cookie refresh e renova access token |
| `POST` | `/api/v1/auth/logout` | Revoga a sessão e limpa o cookie refresh |
| `GET` | `/api/v1/auth/me` | Retorna o perfil da sessão autenticada |
| `PATCH` | `/api/v1/auth/me` | Atualiza nome, curso e instituição |
| `POST` | `/api/v1/auth/password` | Altera senha e invalida todas as sessões |

Rotas autenticadas recebem `Authorization: Bearer <access_token>`. Senhas são
armazenadas com Argon2id; o refresh token fica em cookie `HttpOnly` e apenas seu
hash é persistido. Access tokens duram 30 minutos e refresh tokens são
rotacionados a cada uso.

## Padrão de Resposta de Erro

Todas as exceções de domínio, HTTP ou validação retornam o envelope padronizado:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Mensagem legível descrevendo o erro."
  }
}
```
