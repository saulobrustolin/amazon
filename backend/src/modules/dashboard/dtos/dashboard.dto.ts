import { IsNumber, IsPositive } from "class-validator";

export class DashboardDto {

    @IsNumber()
    invoicing: number;

    @IsNumber()
    grossProfit: number;

    @IsNumber()
    roi: number;

    @IsNumber()
    @IsPositive()
    orderNotUpdated: number;

    @IsNumber()
    cost: number;

    @IsNumber()
    margin: number;

    @IsNumber()
    fixedExpenses: number;

    @IsNumber()
    netProfit: number;

    @IsNumber()
    payment: number;

    @IsNumber()
    nextPayment: number;

    @IsNumber()
    balance: number;
}