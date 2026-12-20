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

        const [ordersPeriod, ordersTotals, expenses, orderNotUpdated, payment, nextPayment] = await Promise.all([
            this.repo
                .createQueryBuilder('o')
                .select('CAST(COALESCE(SUM(o.preco_centavos * (1 - o.comissao_bps / 100)), 0) AS FLOAT)', 'invoicing')
                .addSelect('CAST(COALESCE(SUM(o.custo_centavos), 0) AS FLOAT)', 'cost')
                .where('o.createdAt >= :from', { from })
                .getRawOne<{
                    invoicing: number,
                    cost: number
                }>(),

            this.repo
                .createQueryBuilder('o')
                .select('CAST(COALESCE(SUM(o.preco_centavos * (1 - o.comissao_bps / 100)), 0) AS FLOAT)', 'invoicing')
                .addSelect('CAST(COALESCE(SUM(o.custo_centavos), 0) AS FLOAT)', 'cost')
                .getRawOne<{
                    invoicing: number,
                    cost: number
                }>(),

            this.expenseRepo
                .createQueryBuilder('e')
                .select(
                    'CAST(COALESCE(SUM(CASE WHEN e.createdAt >= :from THEN e.valor_centavos ELSE 0 END), 0) AS FLOAT)',
                    'period',
                )
                .addSelect(
                    'CAST(COALESCE(SUM(e.valor_centavos), 0) AS FLOAT)',
                    'total',
                )
                .setParameter('from', from)
                .getRawOne<{
                    period: number;
                    total: number;
                }>(),

            this.repo.countBy({ updatedCode: false }),

            this.repo
                .createQueryBuilder('f')
                .select('CAST(COALESCE(SUM(f.price * (1 - f.comission / 100)), 0) AS FLOAT)', 'total')
                .where('f.deliveredOn >= :from', { from })
                .getRawOne<{ total: number }>(),

            this.repo
                .createQueryBuilder('f')
                .select('CAST(COALESCE(SUM(f.price * (1 - f.comission / 100)), 0) AS FLOAT)', 'total')
                .where(`f.deliveredOn + INTERVAL '8 days' BETWEEN :start AND :end`, { start, end })
                .getRawOne<{ total: number }>(),
        ]);

        const periodInvoicing = ordersPeriod?.invoicing ?? 0;
        const periodCost = ordersPeriod?.cost ?? 0;

        const totalInvoicing = ordersTotals?.invoicing ?? 0;
        const totalCost = ordersTotals?.cost ?? 0;

        const periodExpenses = expenses?.period ?? 0;
        const totalExpenses = expenses?.total ?? 0;

        const paymentTotal = payment?.total ?? 0;
        const nextPaymentTotal = nextPayment?.total ?? 0;

        const grossProfit = periodInvoicing - periodCost;
        const netProfit = grossProfit - periodExpenses;

        return {
            invoicing: periodInvoicing,
            cost: periodCost,
            grossProfit,
            fixedExpenses: periodExpenses,
            netProfit,
            orderNotUpdated,
            margin: percentage(grossProfit, periodInvoicing),
            roi: percentage(netProfit, periodCost),
            payment: paymentTotal,
            nextPayment: nextPaymentTotal,
            balance: totalInvoicing - totalCost - totalExpenses,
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
