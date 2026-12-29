export interface ObjectDasboardResponse {
    cost: number;
    invoicing: number;
    billing: number;
    netProfit: number;
    margin: number;
    roi: number;
    grossProfit: number;
}

export interface ControlDashboardResponse {
    orderNotUpdated: number;
    fixedExpenses: number;
    balance: number;
}

export interface DashboardResponse {
    total: ObjectDasboardResponse,
    period: ObjectDasboardResponse & {
        nextPayment: number;
    },
    control: ControlDashboardResponse
}