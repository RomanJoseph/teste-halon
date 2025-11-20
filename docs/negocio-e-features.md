# Halon — Regras de Negócio e Features

## Atores e Autenticação

- Usuário autenticado via `POST /auth/login` (JWT em `Authorization: Bearer <token>`).

## Cadastros Base

- **Categorias** (`type: in|out|both`), **Fornecedores/Clientes**, **Formas de Pagamento**, **Contas Bancárias**.
- Exclusão pode ser bloqueada pelo banco se houver vínculo; tratar erro 400/409 no front.
- Contas bancárias identificadas por `bank_name + account_number` para evitar duplicatas no seed.

## Títulos (Contas a Pagar/Receber)

- Campos: `direction (IN/OUT)`, `total_value`, `issue_date`, `due_date`, `status`, `category_id?`, `supplier_id?`, `payment_method_id?`, `bank_account_id?`, `description?`, `observation?`.
- **Status derivado** de parcelas/pagamentos: `pending`, `partial`, `paid`, `overdue`, `cancelled`.
- **Direção não deve ser alterada** após criação (no front não exposta no update).
- **Parcelamento**: criar parcelas manuais; soma das parcelas deve igualar `total_value`.
- **Delete título**: permitido apenas se não houver parcelas pagas/pagamentos (tratado pelo back).
- **Filtros**: status, direção, período de emissão/vencimento, fornecedor, categoria, forma, conta, busca texto.

## Parcelas

- Campos: `value`, `paid_value`, `status (pending|partial|paid|overdue)`, `due_date`, `paid_at?`.
- Editar: vencimento e valor (se não paga).
- Delete: somente se **sem pagamentos** (back bloqueia caso contrário).
- Novas parcelas podem ser adicionadas no detalhe do título.

## Pagamentos

- Campos: `value`, `paid_at`, `sender_bank_account_id`, `receiver_bank_account_id`, `payment_method_id`, `note?`, `status (registered|conciled|voided)`, `conciled_at/by`.
- **Registrar** (`POST /payments`): status inicial `registered`; valor deve ser >0 e não exceder saldo da parcela.
- **Editar**: apenas se `registered`.
- **Conciliar** (`/payments/:id/conciliate`): travar edição; marca conciled_at/by.
- **Void** (`/payments/:id/void`): reabre saldo; mantém histórico com status `voided`.
- **Delete**: permitido se não conciliado; reabre saldo.
- Listagem aceita filtros por `filterBy/filterType/filterValue` (suporta `in` com pipe `|`).

## Anexos (Documentos)

- Upload multipart `POST /documents` com `title_installment_id` + arquivo.
- Tipos aceitos: pdf/jpg/png; limite 5MB (config `UPLOAD_MAX_BYTES`).
- Download em `/documents/:id/download`.
- Update: pode trocar arquivo ou mover de parcela; Delete remove arquivo do storage.
- Storage local em `uploads/` via adapter (trocável futuramente).

## Analytics / Dashboard

- Endpoints:
  - `/analytics/overview` (KPIs: receber/pagar pendente, vencidos, pagos/recebidos no mês).
  - `/analytics/cashflow?months&direction`.
  - `/analytics/by-category`, `/analytics/by-supplier` (distribuição pendente).
  - `/analytics/projection?months` (saldo líquido futuro por mês).
  - `/analytics/recent-payments?limit&direction`.
- Front `/dashboard`: cards KPIs, cashflow, distribuição (pizza), projeção, pagamentos recentes; filtros de meses/direção.

## Filtros e Convenções de API

- Query: `filterBy`, `filterType`, `filterValue` como listas separadas por vírgula; para `in` usar valores separados por `|`.
- Ordenação: `orderBy`, `orderType (ASC|DESC)`.
- Paginação: `page`, `per_page`.

## Seed (dados demo)

- Executa automaticamente no container da API (`seed:if-empty`) se o banco estiver vazio ou sem usuário admin.
- Cria: categorias (Aluguel/Honorários/Mensalidade), fornecedores (Fornecedor A, Cliente XPTO), formas (PIX/TED/Boleto), contas (Banco Demo, Banco Recebimento), usuário `admin/admin`, título demo “Aluguel Escritório” com 2 parcelas.

## Frontend (features)

- **Login** (guard nas rotas internas).
- **Dashboard** (KPI, cashflow, distribuição por categoria/fornecedor, projeção, pagamentos recentes; filtros).
- **Títulos**: listagem com filtros avançados + criação (parcelas manuais); detalhe com edição de título, gestão de parcelas, pagamentos (registrar/editar/conciliar/void/delete) e anexos (upload/update/delete/download).
- **Cadastros**: categorias, fornecedores/clientes, formas de pagamento, contas bancárias.
- **Pagamentos**: tela dedicada com filtros e ações (conciliar/estornar/editar/excluir).

## Backend (arquitetura)

- NestJS modular (módulos por domínio), TypeORM sobre Postgres, entre middleware de transação.
- CORS liberado (`*` por padrão, configurável).
- Uploads via adapter local.

##Próximos passos:

- Implementar sistema de organização com companhia e controle de usuários utilizando RBAC e permitindo uma granularidade maior no controle financeiro

- Testes automatizamos para garantir a saúde do desenvolvimento no decorrer do processamento.
