# Contratos da API REST (`/api/v1`)

## Health Checks & Sistema

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/health` | Liveness check do processo FastAPI |
| `GET` | `/health/ready` | Readiness check (valida conexão ativa com o banco de dados) |
| `GET` | `/api/v1/status` | Status operacional do namespace v1 |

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
