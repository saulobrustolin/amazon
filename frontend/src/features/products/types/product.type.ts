export interface IProduct {
    id: number;
    asin: string;
    name: string;
    urlSupplier: string;
    supplier: string;
    cost: number;
    comission: number;
    price: number;
    isActive: boolean;
    variations: string | null;
    unit: number;
    createdAt: string;
}

export interface ProductsResponse {
    data: IProduct[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }
}