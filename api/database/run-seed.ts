import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as path from 'path';
import { config as loadEnv } from 'dotenv';
import { envConfig } from '../src/infra/env/envConfig';
import { Title } from '../src/modules/titles/entities/title.entity';
import { TitleInstallmente } from '../src/modules/title_installmentes/entities/titleInstallmente.entity';
import { Category } from '../src/modules/categories/entities/category.entity';
import { Supplier } from '../src/modules/suppliers/entities/supplier.entity';
import { PaymentMethod } from '../src/modules/payment_methods/entities/paymentMethod.entity';
import { BankAccount } from '../src/modules/bank_accounts/entities/bankAccount.entity';
import { Payment } from '../src/modules/payments/entities/payment.entity';
import { Document } from '../src/modules/documents/entities/document.entity';
import { BankAccountSupplier } from '../src/modules/bank_account_suppliers/entities/bankAccountSupplier.entity';
import { BankAccountUser } from '../src/modules/bank_account_users/entities/bankAccountUser.entity';
import { User } from '../src/modules/users/entities/user.entity';
import { TitleDirectionEnum } from '../src/modules/titles/enum/titleDirection.enum';
import { TitleStatusEnum } from '../src/modules/titles/enum/titleStatus.enum';
import { TitleInstallmenteStatusEnum } from '../src/modules/title_installmentes/enum/titleInstallmenteStatus.enum';
import { CategoryTypeEnum } from '../src/modules/categories/enum/categoryType.enum';
import { HashService } from '../src/infra/plugins/hash/hash.service';
import { PaymentStatusEnum } from '../src/modules/payments/enum/paymentStatus.enum';

loadEnv({ path: process.env.NODE_ENV ? `.env.${process.env.NODE_ENV}` : undefined });

const dataSource = new DataSource({
  type: 'postgres',
  host: envConfig.database.host,
  port: +(envConfig.database.port ?? 5432),
  username: envConfig.database.username,
  password: envConfig.database.password,
  database: envConfig.database.database,
  logging: false,
  synchronize: false,
  entities: [
    Title,
    TitleInstallmente,
    Category,
    Supplier,
    PaymentMethod,
    BankAccount,
    Payment,
    Document,
    BankAccountSupplier,
    BankAccountUser,
    User,
  ],
});

async function main() {
  await dataSource.initialize();
  const hashService = new HashService();

  const categoryRepo = dataSource.getRepository(Category);
  const supplierRepo = dataSource.getRepository(Supplier);
  const paymentMethodRepo = dataSource.getRepository(PaymentMethod);
  const bankRepo = dataSource.getRepository(BankAccount);
  const titleRepo = dataSource.getRepository(Title);
  const installmentRepo = dataSource.getRepository(TitleInstallmente);
  const userRepo = dataSource.getRepository(User);

  const categories = await categoryRepo
    .createQueryBuilder()
    .insert()
    .values([
      { name: 'Aluguel', type: CategoryTypeEnum.OUT },
      { name: 'Honorários', type: CategoryTypeEnum.OUT },
      { name: 'Mensalidade', type: CategoryTypeEnum.IN },
    ])
    .orIgnore()
    .returning('*')
    .execute()
    .then((res) => res.generatedMaps as Category[]);

  const suppliers = await supplierRepo
    .createQueryBuilder()
    .insert()
    .values([{ name: 'Fornecedor A' }, { name: 'Cliente XPTO' }])
    .orIgnore()
    .returning('*')
    .execute()
    .then((res) => res.generatedMaps as Supplier[]);

  const paymentMethods = await paymentMethodRepo
    .createQueryBuilder()
    .insert()
    .values([{ name: 'PIX' }, { name: 'TED' }, { name: 'Boleto' }])
    .orIgnore()
    .returning('*')
    .execute()
    .then((res) => res.generatedMaps as PaymentMethod[]);

  const accounts = await bankRepo
    .createQueryBuilder()
    .insert()
    .values([
      {
        bank_name: 'Banco Demo',
        bank_code: '000',
        branch_number: '1234',
        account_number: '56789-0',
      },
      {
        bank_name: 'Banco Recebimento',
        bank_code: '001',
        branch_number: '0001',
        account_number: '12345-6',
      },
    ])
    .orIgnore()
    .returning('*')
    .execute()
    .then((res) => res.generatedMaps as BankAccount[]);

  // User demo
  let demoUser = await userRepo.findOne({ where: { login: 'admin' } });
  if (!demoUser) {
    demoUser = userRepo.create({
      name: 'Admin',
      login: 'admin',
      password: await hashService.hash('admin'),
    });
    await userRepo.save(demoUser);
  }

  // Title with 2 installments
  const title = titleRepo.create({
    direction: TitleDirectionEnum.OUT,
    status: TitleStatusEnum.PENDING,
    total_value: 2000,
    issue_date: new Date(),
    due_date: new Date(Date.now() + 30 * 24 * 3600 * 1000),
    category_id: categories[0].id,
    supplier_id: suppliers[0].id,
    payment_method_id: paymentMethods[0].id,
    bank_account_id: accounts[0].id,
    description: 'Aluguel Escritório',
    observation: 'Seed inicial',
  });
  const savedTitle = await titleRepo.save(title);

  const installment1 = installmentRepo.create({
    title_id: savedTitle.id,
    value: 1000,
    paid_value: 0,
    status: TitleInstallmenteStatusEnum.PENDING,
    due_date: new Date(Date.now() + 15 * 24 * 3600 * 1000),
  });
  const installment2 = installmentRepo.create({
    title_id: savedTitle.id,
    value: 1000,
    paid_value: 0,
    status: TitleInstallmenteStatusEnum.PENDING,
    due_date: new Date(Date.now() + 30 * 24 * 3600 * 1000),
  });
  await installmentRepo.save([installment1, installment2]);

  await dataSource.destroy();
  // eslint-disable-next-line no-console
  console.log('Seed concluído com sucesso.');
}

void main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Erro ao executar seed:', err);
  process.exit(1);
});
