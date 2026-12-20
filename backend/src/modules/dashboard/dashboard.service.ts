import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from '../orders/entities/order.entity.js';
import { Repository } from 'typeorm';
import { DashboardDto } from './dtos/dashboard.dto.js';
import { Payment } from '../payments/entities/payment.entity.js';
import { loopAmazon } from './utils/loopAmazon.js';

@Injectable()
export class DashboardService {
    constructor(
        @InjectRepository(Order)
        private readonly repo: Repository<Order>,
        @InjectRepository(Payment)
        private readonly expenseRepo: Repository<Payment>,
    ) { }

    async dashboard(): Promise<DashboardDto> {
        const from = daysAgo(30);
        const { start, end } = loopAmazon();

        const [orders, expenses, orderNotUpdated, payment, nextPayment, balance] = await Promise.all([
            this.repo
                .createQueryBuilder('o')
                .select('COALESCE(SUM(o.preco_centavos * (1 - o.comissao_bps / 100)), 0)', 'invoicing')
                .addSelect('COALESCE(SUM(o.custo_centavos), 0)', 'cost')
                .where('o.createdAt >= :from', { from })
                .getRawOne<{ invoicing: string; cost: string }>(),

            this.expenseRepo
                .createQueryBuilder('e')
                .select('COALESCE(SUM(e.valor_centavos), 0)', 'total')
                .where('e.createdAt >= :from', { from })
                .getRawOne<{ total: string }>(),

            this.repo.countBy({ updatedCode: false }),

            this.repo
                .createQueryBuilder('f')
                .select('COALESCE(SUM(f.price * (1 - f.comission / 100)), 0)', 'total')
                .where('f.deliveredOn >= :from', { from })
                .getRawOne<{ total: string }>(),

            this.repo
                .createQueryBuilder('f')
                .select('COALESCE(SUM(f.price * (1 - f.comission / 100)), 0)', 'total')
                .where(`f.deliveredOn + INTERVAL '8 days' BETWEEN :start AND :end`, { start, end })
                .getRawOne<{ total: string }>(),

            this.repo
                .createQueryBuilder('f')
                .select('COALESCE(SUM(f.price * (1 - f.comission / 100)), 0)', 'total')
                .getRawOne<{ total: string }>(),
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
            payment: toNumber(payment?.total),
            nextPayment: toNumber(nextPayment?.total),
            balance: toNumber(balance?.total)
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
