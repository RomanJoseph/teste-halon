// Seed idempotente via "fetch or create" para dados básicos + usuário admin.
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');

async function insertIfNotExists(client, table, whereSql, whereParams, insertSql, insertParams) {
  const { rowCount } = await client.query(`SELECT 1 FROM ${table} WHERE ${whereSql} LIMIT 1`, whereParams);
  if (rowCount === 0) {
    await client.query(insertSql, insertParams);
  }
}

async function runSeed() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || 'halon',
    password: process.env.DB_PASSWORD || 'halon',
    database: process.env.DB_DATABASE || 'halon',
  });
  await client.connect();
  try {
    // Seed SQL base (contém inserts com ON CONFLICT)
    const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
    await client.query(seedSql);

    // Categorias
    const categoriesSeed = [
      { name: 'Aluguel', type: 'out' },
      { name: 'Honorários', type: 'out' },
      { name: 'Mensalidade', type: 'in' },
    ];
    for (const cat of categoriesSeed) {
      await insertIfNotExists(
        client,
        'categories',
        'name = $1',
        [cat.name],
        `INSERT INTO categories (id, name, type) VALUES (uuid_generate_v4(), $1, $2)`,
        [cat.name, cat.type],
      );
    }

    // Fornecedores
    const suppliersSeed = ['Fornecedor A', 'Cliente XPTO'];
    for (const name of suppliersSeed) {
      await insertIfNotExists(
        client,
        'suppliers',
        'name = $1',
        [name],
        `INSERT INTO suppliers (id, name) VALUES (uuid_generate_v4(), $1)`,
        [name],
      );
    }

    // Formas de pagamento
    const pms = ['PIX', 'TED', 'Boleto'];
    for (const name of pms) {
      await insertIfNotExists(
        client,
        'payment_methods',
        'name = $1',
        [name],
        `INSERT INTO payment_methods (id, name) VALUES (uuid_generate_v4(), $1)`,
        [name],
      );
    }

    // Contas bancárias
    const banks = [
      { bank_name: 'Banco Demo', bank_code: '000', branch_number: '1234', account_number: '56789-0' },
      { bank_name: 'Banco Recebimento', bank_code: '001', branch_number: '0001', account_number: '12345-6' },
    ];
    for (const ba of banks) {
      await insertIfNotExists(
        client,
        'bank_accounts',
        'bank_name = $1 AND account_number = $2',
        [ba.bank_name, ba.account_number],
        `INSERT INTO bank_accounts (id, bank_name, bank_code, branch_number, account_number)
         VALUES (uuid_generate_v4(), $1, $2, $3, $4)`,
        [ba.bank_name, ba.bank_code, ba.branch_number, ba.account_number],
      );
    }

    // Usuário admin
    const { rows: userRows } = await client.query('select id from users where login = $1 limit 1', ['admin']);
    if (!userRows.length) {
      const hash = await bcrypt.hash('admin', 10);
      await client.query(
        `insert into users (id, name, login, password) values (uuid_generate_v4(), $1, $2, $3)`,
        ['Admin', 'admin', hash],
      );
      console.log('Usuário admin criado (login: admin / senha: admin).');
    } else {
      console.log('Usuário admin já existente, seed de usuário ignorado.');
    }

    // Título demo
    const titleExists = await client.query(
      `select id from titles where description = $1 limit 1`,
      ['Aluguel Escritório'],
    );
    if (!titleExists.rowCount) {
      const { rows: catRow } = await client.query(
        `select id from categories where name = 'Aluguel' limit 1`,
      );
      const { rows: supRow } = await client.query(
        `select id from suppliers where name = 'Fornecedor A' limit 1`,
      );
      const { rows: pmRow } = await client.query(
        `select id from payment_methods where name = 'PIX' limit 1`,
      );
      const { rows: baRow } = await client.query(
        `select id from bank_accounts where bank_name = 'Banco Demo' limit 1`,
      );
      const { rows: titleRow } = await client.query(
        `
        INSERT INTO titles (
          id, direction, status, total_value, issue_date, due_date,
          category_id, supplier_id, payment_method_id, bank_account_id, description, observation
        )
        VALUES (
          uuid_generate_v4(), 'OUT', 'pending', 2000.00, CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days',
          $1, $2, $3, $4, $5, $6
        )
        RETURNING id
        `,
        [
          catRow[0]?.id,
          supRow[0]?.id,
          pmRow[0]?.id,
          baRow[0]?.id,
          'Aluguel Escritório',
          'Seed inicial',
        ],
      );
      const titleId = titleRow[0].id;
      await client.query(
        `
        INSERT INTO title_installmentes (id, title_id, value, paid_value, status, due_date)
        VALUES
          (uuid_generate_v4(), $1, 1000.00, 0, 'pending', CURRENT_DATE + INTERVAL '15 days'),
          (uuid_generate_v4(), $1, 1000.00, 0, 'pending', CURRENT_DATE + INTERVAL '30 days')
        `,
        [titleId],
      );
      console.log('Título demo criado com 2 parcelas.');
    } else {
      console.log('Título demo já existente, seed ignorado.');
    }

    console.log('Seed executado com sucesso.');
  } finally {
    await client.end();
  }
}

runSeed().catch((err) => {
  console.error('Erro ao executar seed:', err);
  process.exit(1);
});
