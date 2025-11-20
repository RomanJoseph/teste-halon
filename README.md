# Halon — Subir via Docker Compose

## Como rodar tudo

```bash
docker compose up --build
```

Serviços:

- `db`: Postgres na porta `5432` (volume `pgdata`).
- `api`: porta `3002`; ao subir roda `npm run migration:run` e `npm run seed:if-empty` (cria usuário `admin/admin`, cadastros e título demo se o banco estiver vazio); monta `api/uploads`.
- `front`: porta `8081`, servindo o build apontando para `http://localhost:3002`.

Reset completo (forçar novo seed):

```bash
docker compose down -v && docker compose up --build
```

## Credenciais seed

- Login: `admin`
- Senha: `admin`
- Auth: `POST /auth/login` → `Authorization: Bearer <token>`
