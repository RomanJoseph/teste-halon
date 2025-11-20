const { Client } = require('pg');
const { spawnSync } = require('child_process');

async function shouldSeed() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || 'halon',
    password: process.env.DB_PASSWORD || 'halon',
    database: process.env.DB_DATABASE || 'halon',
  });
  await client.connect();
  try {
    const { rows: cat } = await client.query('select count(*)::int as count from categories');
    const { rows: usr } = await client.query("select count(*)::int as count from users where login = 'admin'");
    return (cat?.[0]?.count ?? 0) === 0 || (usr?.[0]?.count ?? 0) === 0;
  } finally {
    await client.end();
  }
}

async function main() {
  const need = await shouldSeed();
  if (!need) {
    console.log('Seed skip: base já populada.');
    return;
  }
  console.log('Seed: executando porque base está vazia...');
  const res = spawnSync('node', ['database/run-seed.js'], { stdio: 'inherit' });
  if (res.status !== 0) {
    throw new Error(`Seed falhou com status ${res.status}`);
  }
}

main().catch((err) => {
  console.error('Erro ao checar/rodar seed:', err);
  process.exit(1);
});
