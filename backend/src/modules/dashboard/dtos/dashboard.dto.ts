import { IsNumber, IsObject, IsPositive } from "class-validator";

export class ObjectDashboardDto {

    @IsNumber()
    invoicing: number;

    @IsNumber()
    billing: number;

    @IsNumber()
    cost: number;

    @IsNumber()
    grossProfit: number;

    @IsNumber()
    netProfit: number;

    @IsNumber()
    roi: number;

    @IsNumber()
    margin: number;
}

export class ControlDasboardDto {
    
    @IsNumber()
    @IsPositive()
    orderNotUpdated: number;

    @IsNumber()
    fixedExpenses: number;

    @IsNumber()
    balance: number;
}

export class DashboardDto {

    @IsObject()
    total: ObjectDashboardDto;

    @IsObject()
    period: ObjectDashboardDto & {
        nextPayment: number;
    };

    @IsObject()
    control: ControlDasboardDto;
}