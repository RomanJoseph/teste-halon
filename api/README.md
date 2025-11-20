# Halon API (NestJS) — Guia Rápido

## Visão geral
API REST para gestão de títulos (a pagar/receber), parcelas, pagamentos, anexos e analytics. Stack: **NestJS 11 + TypeORM (Postgres)**, autenticação JWT.

## Como rodar local
```bash
cd api
npm install
npm run migration:run   # cria schema
npm run seed            # popula dados (admin/admin, demos)
npm run start:dev       # porta 3002
```
Env exemplo (`.env` ou `.env.development`):
```
DB_HOST=db           # se usar o banco do docker-compose (ou localhost se externo)
DB_PORT=5432
DB_USER=halon
DB_PASSWORD=halon
DB_DATABASE=halon
JWT_SECRET=super_secret
PORT=3002
CORS_ORIGIN=*
```

### Via Docker (compose raiz)
`docker compose up --build` — API em `http://localhost:3002`, roda migrations + seed se vazio (cria admin/admin).

## Estrutura de pastas (relevante)
```
src/
  app.module.ts          # módulo raiz
  main.ts                # bootstrap Nest + CORS
  infra/
    database/            # providers TypeORM, primary repo
    env/                 # envConfig
    storage/             # adapters de upload (local)
  modules/
    auth/                # login, JWT guard
    categories/          # CRUD categorias
    suppliers/           # CRUD fornecedores/clientes
    payment_methods/     # CRUD formas de pagamento
    bank_accounts/       # CRUD contas bancárias
    titles/              # títulos + status
    title_installmentes/ # parcelas (CRUD)
    payments/            # pagamentos, conciliate, void
    documents/           # anexos (upload/download)
    analytics/           # KPIs, cashflow, distribuição
database/
  migrations/            # migrations TypeORM
  seed.sql               # stub, seed real via JS
  run-migrations.ts      # script migrations
  run-seed.js            # seed idempotente (admin + dados demo)
  run-seed-if-empty.js   # roda seed só se vazio/faltar admin
```

## Scripts úteis
- `npm run migration:run` — aplica migrations.
- `npm run seed` — seed sempre.
- `npm run seed:if-empty` — seed se base vazia ou sem admin.
- `npm run start:dev` / `start:prod`.

## Autenticação
`POST /auth/login` → `Authorization: Bearer <token>` em todas as demais rotas.

## Endpoints principais (resumo)
- Cadastros: `/categories`, `/suppliers`, `/payment_methods`, `/bank_accounts`.
- Títulos/parcelas: `/titles`, `/title_installmentes`.
- Pagamentos: `/payments` (+ `/conciliate`, `/void`).
- Anexos: `/documents` (+ `/download`).
- Analytics: `/analytics/overview|cashflow|by-category|by-supplier|projection|recent-payments`.

## Convenções
- Filtros: `filterBy`, `filterType`, `filterValue` (listas em vírgula, `in` usa `|`).
- Uploads: multipart em `/documents`.
- Status: `TitleStatus` (`pending|partial|paid|overdue|cancelled`), `PaymentStatus` (`registered|conciled|voided`).
