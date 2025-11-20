# Halon - Finance Titles API

## Como Rodar o Projeto

Para rodar o projeto, você precisa ter o Docker e o Docker Compose instalados em sua máquina. Com os dois instalados, siga os seguintes passos:

1. Clone o repositório:

```bash
git clone <url-do-repositorio>
```

2. Navegue até a pasta do projeto:

```bash
cd <nome-da-pasta>
```

3. Execute o seguinte comando para construir e iniciar os containers Docker:

```bash
docker compose up -d --build
```

A aplicação estará disponível em `http://localhost:3002`.

## Arquitetura do Projeto

O projeto segue uma arquitetura modular e em camadas, projetada para separação de responsabilidades, testabilidade e escalabilidade.

### Módulos

Cada recurso principal da aplicação é encapsulado em seu próprio módulo (por exemplo, `UsersModule`, `TasksModule`, `AuthModule`). Isso ajuda a organizar o código e a manter um baixo acoplamento entre os diferentes recursos.

### Camadas

Dentro de cada módulo, o código é organizado em várias camadas:

- **Controller**: Lida com as requisições HTTP de entrada, valida os dados da requisição e invoca os serviços apropriados.
- **Service**: Contém a lógica de negócios principal. Os serviços orquestram o fluxo de dados e interagem com a camada de repositório para acessar o banco de dados.
- **Repository**: Abstrai o acesso aos dados. Os repositórios fornecem uma interface para consultar e manipular entidades no banco de dados.

## Features

### Autenticação com JWT

A autenticação é implementada usando JSON Web Tokens (JWT). O fluxo de autenticação é o seguinte:

1. **Registro**: O usuário se registra com nome, email e senha. A senha é hasheada usando `bcrypt` antes de ser salva no banco de dados.
2. **Login**: O usuário faz login com email e senha. Se as credenciais estiverem corretas, um JWT é gerado e retornado ao usuário.
3. **Rotas Autenticadas**: Para acessar rotas protegidas, o usuário deve incluir o JWT no cabeçalho de autorização como um Bearer token.
4. **Validação do Token**: O `AuthGuard` intercepta as requisições para rotas protegidas e usa o `ValidateTokenService` para verificar a validade do token.

### Filtro Dinâmico

A listagem de tarefas (`GET /tasks`) suporta filtros dinâmicos, paginação e ordenação através de query parameters.

- `page`: Número da página (padrão: 1).
- `per_page`: Número de itens por página (padrão: 10).
- `filterBy`: Campos a serem filtrados (separados por vírgula).
- `filterType`: Tipos de filtro (separados por vírgula). Os tipos suportados são `equals`, `contains` e `in`.
- `filterValue`: Valores do filtro (separados por vírgula).
- `orderBy`: Campo para ordenação.
- `orderType`: Tipo de ordenação (`ASC` ou `DESC`).

**Exemplo de Uso:**

`GET /tasks?filterBy=status&filterType=eq&filterValue=completed&orderBy=created_at&orderType=DESC`

Esta requisição irá filtrar as tarefas onde o `status` é igual a `completed` e irá ordenar os resultados por `created_at` em ordem decrescente.

### PrimaryRepository e PrimaryEntity

Para agilizar o desenvolvimento e manter o código genérico, o projeto utiliza um `PrimaryRepository` e uma `PrimaryEntity`. A `PrimaryEntity` é uma classe base que define campos comuns a todas as entidades, como `id`, `created_at` e `updated_at`. O `PrimaryRepository` é um repositório genérico que fornece métodos da ORM diretamente ao serviço, que podem ser estendidos por repositórios específicos de cada entidade.

### Transações em Escopo de Controller

Para garantir a consistência dos dados, o projeto utiliza um middleware de transação que intercepta todas as requisições que não são do tipo `GET`. O middleware inicia uma transação no início da requisição e a commita no final, se tudo ocorrer bem. Em caso de erro, a transação é revertida (rollback), garantindo que nenhuma operação incompleta seja salva no banco de dados. Note que, é possível selecionar quais controller você quer que estejam em escopo de transação.

## Endpoints da API

A documentação completa da API com todos os endpoints disponíveis pode ser acessada em `http://localhost:3000/api`.

Principais recursos cobertos:
- Autenticação JWT.
- Cadastros: categorias, fornecedores/clientes, contas bancárias, formas de pagamento.
- Títulos (pagar/receber) com parcelas, pagamentos parciais e status automáticos.
- Upload/Documentos: entidade de metadados presente; ajuste de storage pode ser plugado.
- Casos de uso detalhados para finalizar escopo: veja `../docs/use-cases.md`.

## Conciliação de pagamentos
- Novo status de pagamento: `registered` (padrão), `conciled`, `voided`.
- Endpoints:
  - `POST /payments/:id/conciliate` — marca pagamento como conciliado (não altera valores).
  - `POST /payments/:id/void` — estorna pagamento não conciliado, reabrindo saldo da parcela.
  - `DELETE /payments/:id` — bloqueado para conciliados; remove pagamento e reabre saldo.
- Edições em pagamentos conciliados/voided são bloqueadas (exceto via rotas específicas).

## Banco de Dados (schema/seed)

- O TypeORM está configurado para **não sincronizar em produção** (`TYPEORM_SYNCHRONIZE=false` ou `NODE_ENV=production`). Em desenvolvimento, o padrão é `true` para agilidade.
- Para um caminho seguro, aplique o schema SQL e o seed de exemplo:

```bash
# schema
psql "postgres://halon:halon@localhost:5432/halon" -f database/schema.sql

# dados de exemplo
psql "postgres://halon:halon@localhost:5432/halon" -f database/seed.sql
```

Arquivos:
- `database/schema.sql`: cria tabelas e FKs (users, categories, suppliers, bank_accounts, payment_methods, titles, installments, payments, documents).
- `database/seed.sql`: exemplos de categorias, fornecedor/cliente, contas, formas de pagamento e um título a pagar com 2 parcelas.

Guia detalhado de integração frontend (rotas, payloads, regras, layout): veja `../docs/frontend-integration.md`.

## Upload de documentos (anexos)
- Endpoint de criação: `POST /documents` com `multipart/form-data` (campos: `title_installment_id`, `file`).
- Tipos aceitos: pdf, jpg, png. Tamanho padrão: até `UPLOAD_MAX_BYTES` (5MB por default).
- Armazenamento: pasta configurável (`UPLOADS_DIR`, default `uploads/`) via `LocalStorageAdapter`. Trocável por S3 no futuro via token `STORAGE_ADAPTER`.
- Download: `GET /documents/:id/download`.

## Variáveis de ambiente relevantes
- `TYPEORM_SYNCHRONIZE` (padrão: `true`, muda para `false` quando `NODE_ENV=production`).
- `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `DATABASE_NAME`.
- `JWT_SECRET`.
- `UPLOADS_DIR` (destino dos arquivos).
- `UPLOAD_MAX_BYTES` (limite de tamanho por arquivo, default 5MB).
- `CORS_ORIGIN` (lista separada por vírgula ou `*` para refletir qualquer origem; default `*` para desenvolvimento).

## Tecnologias Utilizadas

- **NestJS**: Framework Node.js para construir aplicações de servidor eficientes e escaláveis.
- **TypeORM**: ORM para TypeScript e JavaScript.
- **PostgreSQL**: Banco de dados relacional de código aberto.
- **Docker**: Plataforma para desenvolver, enviar e executar aplicações em containers.
- **JWT**: Padrão aberto para criar tokens de acesso.
- **class-validator** e **class-transformer**: Bibliotecas para validação e transformação de dados.

# nevoa-api
