# Halon Frontend (React + Vite) — Guia Rápido

## Como rodar
```bash
cd front
npm install
cp .env.example .env   # defina VITE_API_URL=http://localhost:3002
npm run dev -- --host --port 8081  # dev
# build
npm run build
npm run preview
```

### Via Docker (compose raiz)
`docker compose up --build` — front servido em `http://localhost:8081` apontando para `http://api:3002`.

## Estrutura de pastas (relevante)
```
src/
  App.tsx             # rotas protegidas + layout
  main.tsx            # bootstrap React
  index.css           # tema (cores #FF6363 primário)
  components/         # layout (AppLayout, Sidebar), UI (shadcn)
  hooks/              # hooks úteis
  lib/api.ts          # cliente Axios com JWT interceptor
  pages/              # telas (Login, Dashboard, Titles, TitleDetails,
                      # cadastros: Categories, Suppliers, BankAccounts,
                      # PaymentMethods, Payments)
  types/api.ts        # DTOs/Enums
```

## Rotas principais
- `/login`
- `/dashboard` (analytics, filtros de meses/direção)
- `/titles` (lista + criação de títulos com parcelas manuais)
- `/titles/:id` (detalhe: editar título, parcelas, pagamentos, anexos)
- `/payments`, `/categories`, `/suppliers`, `/bank-accounts`, `/payment-methods`

## Integração com API
Defina `VITE_API_URL` (ex.: `http://localhost:3002` local ou `http://api:3002` no compose). Axios injeta `Authorization: Bearer <token>` a partir do localStorage (`access_token`).

## Estado/Ferramentas
- React + TypeScript + Vite
- @tanstack/react-query para chamadas/fetch/cache
- shadcn/ui para componentes

## Autenticação
Login simples (`POST /auth/login`); rotas internas protegidas via `ProtectedRoute`.
