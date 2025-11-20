-- Dados de exemplo para desenvolvimento/local

INSERT INTO categories (id, name, type) VALUES
  (uuid_generate_v4(), 'Aluguel', 'out'),
  (uuid_generate_v4(), 'Honorários', 'out'),
  (uuid_generate_v4(), 'Mensalidade', 'in')
ON CONFLICT DO NOTHING;

INSERT INTO suppliers (id, name) VALUES
  (uuid_generate_v4(), 'Fornecedor A'),
  (uuid_generate_v4(), 'Cliente XPTO')
ON CONFLICT DO NOTHING;

INSERT INTO payment_methods (id, name) VALUES
  (uuid_generate_v4(), 'PIX'),
  (uuid_generate_v4(), 'TED'),
  (uuid_generate_v4(), 'Boleto')
ON CONFLICT DO NOTHING;

INSERT INTO bank_accounts (id, bank_name, bank_code, branch_number, account_number) VALUES
  (uuid_generate_v4(), 'Banco Demo', '000', '1234', '56789-0'),
  (uuid_generate_v4(), 'Banco Recebimento', '001', '0001', '12345-6')
ON CONFLICT DO NOTHING;

-- Exemplo de título a pagar com 2 parcelas
WITH cat AS (
  SELECT id FROM categories WHERE name = 'Aluguel' LIMIT 1
), sup AS (
  SELECT id FROM suppliers WHERE name = 'Fornecedor A' LIMIT 1
), pm AS (
  SELECT id FROM payment_methods WHERE name = 'PIX' LIMIT 1
), ba AS (
  SELECT id FROM bank_accounts WHERE bank_name = 'Banco Demo' LIMIT 1
), ins AS (
  INSERT INTO titles (
    id, direction, status, total_value, issue_date, due_date,
    category_id, supplier_id, payment_method_id, bank_account_id, description, observation
  )
  SELECT uuid_generate_v4(), 'OUT', 'pending', 2000.00, CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days',
         cat.id, sup.id, pm.id, ba.id, 'Aluguel Escritório', 'Exemplo seed'
  FROM cat, sup, pm, ba
  RETURNING id
)
INSERT INTO title_installmentes (id, title_id, value, paid_value, status, due_date)
SELECT uuid_generate_v4(), ins.id, v.value, 0, 'pending', v.due
FROM ins, (VALUES
  (1000.00, CURRENT_DATE + INTERVAL '15 days'),
  (1000.00, CURRENT_DATE + INTERVAL '30 days')
) AS v(value, due);
