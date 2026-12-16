export interface PaymentsResponse {
    data: IPayment[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }
}

export interface IPayment {
    id: number;
    description: string;
    category: 'ferramenta' | 'entrada';
    value: number;
    maturity?: string;
    recurrence: 'unico' | 'anual' | 'diario' | 'semanal';
    paid: boolean;
    type: 'expense' | 'income';
    obs: string;
    createdAt: string;
}