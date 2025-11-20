# Halon — Como rodar (Backend + Frontend)

## Requisitos

- Node.js 22+ (npm/yarn/bun à sua escolha).
- PostgreSQL 13+ rodando.
- Crie `.env.development` (ou `.env`) no backend e `.env` no front.

## Backend (`api/`)

1. Instale deps:

```bash
cd api
npm install
```

2. Configure `.env.development` (exemplo):

```
DB_HOST=localhost
DB_PORT=5432
DB_USER=halon
DB_PASSWORD=halon
DB_DATABASE=halon
JWT_SECRET=super_secret
PORT=3002
```

3. Rode migrations (schema versionado):

```bash
npm run migration:run
```

4. Rode seed (dados + usuário admin/admin):

```bash
npm run seed
```

5. Suba o servidor:

```bash
npm run start:dev      # modo watch
# ou produção:
npm run build && npm run start:prod
```

## Frontend (`front/`)

1. Instale deps:

```bash
cd front
npm install
```

2. Configure `.env`:

```
VITE_API_URL=http://localhost:3002
```

3. Rode em dev (ajuste porta se precisar):

```bash
npm run dev -- --host --port 8081
```

4. Build/preview:

```bash
npm run build
npm run preview
```

## Credenciais de teste

- Login: `admin`
- Senha: `admin`
- Autenticação: `POST /auth/login` → `Authorization: Bearer <token>`

## Scripts úteis

- Backend: `migration:run`, `seed`, `start:dev`, `start:prod`.
- Frontend: `dev`, `build`, `preview`.

## Notas

- CORS liberado por padrão (`CORS_ORIGIN="*"`); ajuste se precisar restringir.
- Uploads ficam em `api/uploads` (configure `UPLOADS_DIR`).
