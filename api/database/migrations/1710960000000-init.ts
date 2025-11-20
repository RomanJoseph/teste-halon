import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1710960000000 implements MigrationInterface {
  name = 'Init1710960000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS users (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        name varchar(255) NOT NULL,
        login varchar(255) UNIQUE NOT NULL,
        password varchar(255) NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        name varchar(255) NOT NULL UNIQUE,
        type varchar(20) NOT NULL DEFAULT 'both',
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS suppliers (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        name varchar(255) NOT NULL,
        notes text NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS bank_accounts (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        bank_name varchar(255) NOT NULL,
        bank_code varchar(20) NOT NULL,
        branch_number varchar(50) NOT NULL,
        account_number varchar(50) NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS payment_methods (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        name varchar(255) NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS titles (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        direction varchar(10) NOT NULL,
        status varchar(20) NOT NULL,
        total_value numeric(12,2) NOT NULL,
        issue_date date NOT NULL,
        due_date date NOT NULL,
        paid_at timestamptz NULL,
        category_id uuid NULL REFERENCES categories(id) ON DELETE SET NULL,
        supplier_id uuid NULL REFERENCES suppliers(id) ON DELETE SET NULL,
        payment_method_id uuid NULL REFERENCES payment_methods(id) ON DELETE SET NULL,
        bank_account_id uuid NULL REFERENCES bank_accounts(id) ON DELETE SET NULL,
        description text NULL,
        observation text NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS title_installmentes (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        title_id uuid NOT NULL REFERENCES titles(id) ON DELETE CASCADE,
        value numeric(12,2) NOT NULL,
        paid_value numeric(12,2) NOT NULL DEFAULT 0,
        status varchar(20) NOT NULL,
        due_date date NOT NULL,
        paid_at timestamptz NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        title_installment_id uuid NOT NULL REFERENCES title_installmentes(id) ON DELETE CASCADE,
        value numeric(12,2) NOT NULL,
        sender_bank_account_id uuid NOT NULL REFERENCES bank_accounts(id),
        receiver_bank_account_id uuid NOT NULL REFERENCES bank_accounts(id),
        payment_method_id uuid NOT NULL REFERENCES payment_methods(id),
        paid_at timestamptz NOT NULL,
        note text NULL,
        status varchar(20) NOT NULL DEFAULT 'registered',
        conciled_at timestamptz NULL,
        conciled_by uuid NULL REFERENCES users(id),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS documents (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        title_installment_id uuid NOT NULL REFERENCES title_installmentes(id) ON DELETE CASCADE,
        file_path text NOT NULL,
        original_name text NOT NULL,
        mime_type varchar(255) NOT NULL,
        size int NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS bank_account_suppliers (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        supplier_id uuid NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
        bank_account_id uuid NOT NULL REFERENCES bank_accounts(id) ON DELETE CASCADE,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS bank_account_users (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        bank_account_id uuid NOT NULL REFERENCES bank_accounts(id) ON DELETE CASCADE,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS bank_account_users`);
    await queryRunner.query(`DROP TABLE IF EXISTS bank_account_suppliers`);
    await queryRunner.query(`DROP TABLE IF EXISTS documents`);
    await queryRunner.query(`DROP TABLE IF EXISTS payments`);
    await queryRunner.query(`DROP TABLE IF EXISTS title_installmentes`);
    await queryRunner.query(`DROP TABLE IF EXISTS titles`);
    await queryRunner.query(`DROP TABLE IF EXISTS payment_methods`);
    await queryRunner.query(`DROP TABLE IF EXISTS bank_accounts`);
    await queryRunner.query(`DROP TABLE IF EXISTS suppliers`);
    await queryRunner.query(`DROP TABLE IF EXISTS categories`);
    await queryRunner.query(`DROP TABLE IF EXISTS users`);
  }
}
