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
        private readonly paymentRepo: Repository<Payment>,
    ) { }

    async dashboard(): Promise<DashboardDto> {
        const from = daysAgo(30);
        const { start, end } = loopAmazon();

        const [ordersPeriod, ordersTotals, expenses, incomes, orderNotUpdated, nextPayment] = await Promise.all([
            this.repo
                .createQueryBuilder('o')
                .select('CAST(COALESCE(SUM(o.preco_centavos * (1 - o.comissao_bps / 100)), 0) AS FLOAT)', 'invoicing')
                .addSelect('CAST(COALESCE(SUM(o.custo_centavos), 0) AS FLOAT)', 'cost')
                .addSelect('CAST(COALESCE(SUM(o.preco_centavos), 0) AS FLOAT)', 'billing')
                .where('o.createdAt >= :from', { from })
                .getRawOne<{
                    invoicing: number,
                    cost: number,
                    billing: number
                }>(),

            this.repo
                .createQueryBuilder('o')
                .select('CAST(COALESCE(SUM(o.preco_centavos * (1 - o.comissao_bps / 100)), 0) AS FLOAT)', 'invoicing')
                .addSelect('CAST(COALESCE(SUM(o.custo_centavos), 0) AS FLOAT)', 'cost')
                .addSelect('CAST(COALESCE(SUM(o.preco_centavos), 0) AS FLOAT)', 'billing')
                .getRawOne<{
                    invoicing: number,
                    cost: number,
                    billing: number
                }>(),

            this.paymentRepo
                .createQueryBuilder('e')
                .select(
                    `CAST(COALESCE(SUM(CASE WHEN e.createdAt >= :from THEN e.valor_centavos ELSE 0 END), 0) AS FLOAT)`,
                    'period',
                )
                .addSelect(
                    'CAST(COALESCE(SUM(e.valor_centavos), 0) AS FLOAT)',
                    'total',
                )
                .setParameter('from', from)
                .where(`e.type = 'expense'`)
                .getRawOne<{
                    period: number;
                    total: number;
                }>(),

            this.paymentRepo
                .createQueryBuilder('e')
                .select(
                    `CAST(COALESCE(SUM(CASE WHEN e.createdAt >= :from THEN e.valor_centavos ELSE 0 END), 0) AS FLOAT)`,
                    'period',
                )
                .addSelect(
                    'CAST(COALESCE(SUM(e.valor_centavos), 0) AS FLOAT)',
                    'total',
                )
                .setParameter('from', from)
                .where(`e.type = 'income'`)
                .getRawOne<{
                    period: number;
                    total: number;
                }>(),

            this.repo.countBy({ updatedCode: false }),

            this.repo
                .createQueryBuilder('f')
                .select('CAST(COALESCE(SUM(f.price * (1 - f.comission / 100)), 0) AS FLOAT)', 'total')
                .where(`f.deliveredOn + INTERVAL '8 days' BETWEEN :start AND :end`, { start, end })
                .getRawOne<{ total: number }>(),
        ]);

        const periodInvoicing = ordersPeriod?.invoicing ?? 0;
        const periodCost = ordersPeriod?.cost ?? 0;
        const periodBilling = ordersPeriod?.billing ?? 0;
        const periodExpenses = expenses?.period ?? 0;

        const periodGrossProfit = periodInvoicing - periodCost;
        const periodNetProfit = periodGrossProfit - periodExpenses;

        const totalInvoicing = ordersTotals?.invoicing ?? 0;
        const totalCost = ordersTotals?.cost ?? 0;
        const totalBilling = ordersTotals?.billing ?? 0;
        const totalExpenses = expenses?.total ?? 0;
        const totalIncomes = incomes?.total ?? 0;

        const totalGrossProfit = totalInvoicing - totalCost;
        const totalNetProfit = totalGrossProfit - totalExpenses;

        const nextPaymentTotal = nextPayment?.total ?? 0;

        return {
            period: {
                invoicing: periodInvoicing,
                cost: periodCost,
                billing: periodBilling,
                grossProfit: periodGrossProfit,
                netProfit: periodNetProfit,
                margin: percentage(periodGrossProfit, periodInvoicing),
                roi: percentage(periodNetProfit, periodCost),
                nextPayment: nextPaymentTotal,
            },
            total: {
                invoicing: totalInvoicing,
                cost: totalCost,
                billing: totalBilling,
                grossProfit: totalGrossProfit,
                netProfit: totalNetProfit,
                margin: percentage(totalGrossProfit, periodInvoicing),
                roi: percentage(totalNetProfit, periodCost),
            },
            control: {
                fixedExpenses: periodExpenses,
                orderNotUpdated,
                balance: totalInvoicing - totalCost - totalExpenses + totalIncomes,
            }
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
