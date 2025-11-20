import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { envConfig } from '../src/infra/env/envConfig';
import * as path from 'path';

// Carrega .env (igual ao envConfig)
const envPath =
  process.env.NODE_ENV === 'production'
    ? '.env'
    : `.env.${process.env.NODE_ENV || 'development'}`;
dotenv.config({ path: envPath });

const dataSource = new DataSource({
  type: 'postgres',
  host: envConfig.database.host,
  port: Number(envConfig.database.port ?? 5432),
  username: envConfig.database.username,
  password: envConfig.database.password,
  database: envConfig.database.database,
  entities: [path.join(__dirname, '../src/**/*.entity{.ts,.js}')],
  migrations: [path.join(__dirname, './migrations/*{.ts,.js}')],
  synchronize: false,
  logging: false,
});

async function run() {
  await dataSource.initialize();
  await dataSource.runMigrations();
  await dataSource.destroy();
  // eslint-disable-next-line no-console
  console.log('Migrations executed successfully');
}

run().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Error running migrations', err);
  process.exit(1);
});
