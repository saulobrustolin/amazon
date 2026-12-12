import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from '../orders/entities/order.entity.js';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { DashboardDto } from './dtos/dashboard.dto.js';
import { Expense } from '../expenses/entities/expense.entity.js';

@Injectable()
export class DashboardService {
    constructor(
        @InjectRepository(Order)
        private readonly repo: Repository<Order>,
        @InjectRepository(Expense)
        private readonly expenseRepo: Repository<Expense>,
    ) { }

    async dashboard(): Promise<DashboardDto> {
        const from = daysAgo(30);

        const [orders, expenses, orderNotUpdated] = await Promise.all([
            this.repo
                .createQueryBuilder('o')
                .select('COALESCE(SUM(o.preco_centavos * (1 - o.comissao_bps::numeric / 10000)), 0) / 100', 'invoicing')
                .addSelect('COALESCE(SUM(o.custo_centavos), 0)::numeric / 100', 'cost')
                .where('o.createdAt >= :from', { from })
                .getRawOne<{ invoicing: string; cost: string }>(),

            this.expenseRepo
                .createQueryBuilder('e')
                .select('COALESCE(SUM(e.valor_centavos), 0)::numeric / 100', 'total')
                .where('e.createdAt >= :from', { from })
                .getRawOne<{ total: string }>(),

            this.repo.countBy({ updatedCode: false }),
        ]);

        const invoicing = toNumber(orders?.invoicing);
        const cost = toNumber(orders?.cost);
        const fixedExpenses = toNumber(expenses?.total);
        const grossProfit = invoicing - cost;
        const netProfit = grossProfit - fixedExpenses;

        return {
            invoicing,
            cost,
            grossProfit,
            fixedExpenses,
            netProfit,
            orderNotUpdated,
            margin: percentage(grossProfit, invoicing),
            roi: percentage(netProfit, cost),
        };
    }
}

const toNumber = (value?: string | null): number => Number(value ?? 0);

const percentage = (part: number, total: number): number =>
    total === 0 ? 0 : (part / total) * 100;

const daysAgo = (days: number): Date => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date;
};
