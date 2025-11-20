import { Inject, Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { PaymentStatusEnum } from 'src/modules/payments/enum/paymentStatus.enum';
import { TRANSACTIONAL_ENTITY_MANAGER } from 'src/infra/database/typeorm/transactional-entity-manager.provider';

@Injectable()
export class AnalyticsService {
  constructor(
    @Inject(TRANSACTIONAL_ENTITY_MANAGER)
    private readonly manager: EntityManager,
  ) {}

  async getOverview() {
const now = new Date();
    const startOfMonth = new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1));
    const endOfMonth = new Date(Date.UTC(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59));

    const [[receivePending], [payPending], [overdue], [paidMonthIn], [paidMonthOut]] =
      await Promise.all([
        this.manager.query(
          `
          select coalesce(sum(value - paid_value),0) as total
          from title_installmentes ti
          join titles t on t.id = ti.title_id
          where t.direction = 'IN' and t.status != 'cancelled' and (ti.paid_value < ti.value)
          `,
        ),
        this.manager.query(
          `
          select coalesce(sum(value - paid_value),0) as total
          from title_installmentes ti
          join titles t on t.id = ti.title_id
          where t.direction = 'OUT' and t.status != 'cancelled' and (ti.paid_value < ti.value)
          `,
        ),
        this.manager.query(
          `
          select coalesce(count(*),0) as count, coalesce(sum(value - paid_value),0) as total
          from title_installmentes ti
          join titles t on t.id = ti.title_id
          where t.status != 'cancelled'
            and (ti.paid_value < ti.value)
            and ti.due_date < now()::date
          `,
        ),
        this.manager.query(
          `
          select coalesce(sum(p.value),0) as total
          from payments p
          where p.status != $1
            and p.paid_at between $2 and $3
          `,
          [PaymentStatusEnum.VOIDED, startOfMonth, endOfMonth],
        ),
        this.manager.query(
          `
          select coalesce(sum(p.value),0) as total
          from payments p
          join title_installmentes ti on ti.id = p.title_installment_id
          join titles t on t.id = ti.title_id
          where p.status != $1
            and t.direction = 'OUT'
            and p.paid_at between $2 and $3
          `,
          [PaymentStatusEnum.VOIDED, startOfMonth, endOfMonth],
        ),
      ]);

    return {
      to_receive_pending: Number(receivePending?.total ?? 0),
      to_pay_pending: Number(payPending?.total ?? 0),
      overdue_total: Number(overdue?.total ?? 0),
      overdue_count: Number(overdue?.count ?? 0),
      paid_this_month_in: Number(paidMonthIn?.total ?? 0),
      paid_this_month_out: Number(paidMonthOut?.total ?? 0),
    };
  }

  async getCashflow(monthsBack = 6, direction?: 'IN' | 'OUT') {
    const today = new Date();
    const start = new Date(Date.UTC(today.getFullYear(), today.getMonth() - (monthsBack - 1), 1));

    const installments = await this.manager.query(
      `
      select
        to_char(date_trunc('month', ti.due_date), 'YYYY-MM') as month,
        t.direction,
        coalesce(sum(ti.value - ti.paid_value),0) as total
      from title_installmentes ti
      join titles t on t.id = ti.title_id
      where ti.due_date >= $1
        ${direction ? 'and t.direction = $2' : ''}
      group by 1,2
      order by 1 desc
      `,
      direction ? [start, direction] : [start],
    );

    const map: Record<string, { month: string; to_receive: number; to_pay: number }> = {};
    installments.forEach((row) => {
      const key = row.month;
      if (!map[key]) {
        map[key] = { month: key, to_receive: 0, to_pay: 0 };
      }
      if (row.direction === 'IN') {
        map[key].to_receive = Number(row.total);
      } else {
        map[key].to_pay = Number(row.total);
      }
    });

    // ensure list sorted ascending by month
    const result = Object.values(map).sort((a, b) => (a.month > b.month ? 1 : -1));
    return result;
  }

  async getRecentPayments(limit = 5, direction?: 'IN' | 'OUT') {
    const rows = await this.manager.query(
      `
      select p.id,
             p.value,
             p.status,
             p.paid_at,
             p.title_installment_id,
             t.description,
             t.direction
      from payments p
      join title_installmentes ti on ti.id = p.title_installment_id
      join titles t on t.id = ti.title_id
      ${direction ? 'where t.direction = $2' : ''}
      order by p.paid_at desc
      limit $1
      `,
      direction ? [limit, direction] : [limit],
    );
    return rows.map((r) => ({
      id: r.id,
      value: Number(r.value),
      status: r.status,
      paid_at: r.paid_at,
      title_installment_id: r.title_installment_id,
      title_description: r.description,
      direction: r.direction,
    }));
  }

  async getByCategory(direction?: 'IN' | 'OUT', limit = 10) {
    const rows = await this.manager.query(
      `
      select coalesce(c.name, 'Sem categoria') as name,
             coalesce(sum(ti.value - ti.paid_value),0) as total,
             count(*) as count
      from title_installmentes ti
      join titles t on t.id = ti.title_id
      left join categories c on c.id = t.category_id
      where t.status != 'cancelled'
        and (ti.value - ti.paid_value) > 0
        ${direction ? 'and t.direction = $1' : ''}
      group by c.name
      order by total desc
      limit $2
      `,
      direction ? [direction, limit] : [limit],
    );
    return rows.map((r) => ({
      name: r.name,
      total: Number(r.total),
      count: Number(r.count),
    }));
  }

  async getBySupplier(direction?: 'IN' | 'OUT', limit = 10) {
    const rows = await this.manager.query(
      `
      select coalesce(s.name, 'Sem fornecedor/cliente') as name,
             coalesce(sum(ti.value - ti.paid_value),0) as total,
             count(*) as count
      from title_installmentes ti
      join titles t on t.id = ti.title_id
      left join suppliers s on s.id = t.supplier_id
      where t.status != 'cancelled'
        and (ti.value - ti.paid_value) > 0
        ${direction ? 'and t.direction = $1' : ''}
      group by s.name
      order by total desc
      limit $2
      `,
      direction ? [direction, limit] : [limit],
    );
    return rows.map((r) => ({
      name: r.name,
      total: Number(r.total),
      count: Number(r.count),
    }));
  }

  async getProjection(monthsBack = 6) {
    const today = new Date();
    const start = new Date(Date.UTC(today.getFullYear(), today.getMonth(), 1));
    const end = new Date(Date.UTC(today.getFullYear(), today.getMonth() + monthsBack, 0, 23, 59, 59));

    const rows = await this.manager.query(
      `
      select to_char(date_trunc('month', ti.due_date), 'YYYY-MM') as month,
             t.direction,
             coalesce(sum(ti.value - ti.paid_value),0) as total
      from title_installmentes ti
      join titles t on t.id = ti.title_id
      where ti.due_date between $1 and $2
        and t.status != 'cancelled'
        and (ti.value - ti.paid_value) > 0
      group by 1,2
      order by 1 asc
      `,
      [start, end],
    );

    const map: Record<string, { month: string; to_receive: number; to_pay: number; net: number }> = {};
    rows.forEach((r) => {
      const key = r.month;
      if (!map[key]) map[key] = { month: key, to_receive: 0, to_pay: 0, net: 0 };
      if (r.direction === 'IN') map[key].to_receive = Number(r.total);
      else map[key].to_pay = Number(r.total);
    });
    Object.values(map).forEach((item) => {
      item.net = Number(item.to_receive) - Number(item.to_pay);
    });

    return Object.values(map).sort((a, b) => (a.month > b.month ? 1 : -1));
  }
}
