import { Product, Supplier } from "../entities/product.entity.js";

export interface IProduct {
    id: number;
    asin: string;
    name: string;
    urlAmazon: string;
    urlSupplier: string;
    supplier: Supplier;
    cost: number;
    price: number;
    cpa: number | null;
    isActive: boolean;
    variations: string | null;
    unit: number;
    createdAt: Date;
}

export function toProduct(p: Product): IProduct {
    return {
        id: p.id,
        asin: p.asin,
        name: p.name,
        urlAmazon: p.urlAmazon,
        urlSupplier: p.urlSupplier,
        supplier: p.supplier,
        cost: p.cost,
        price: p.price,
        cpa: p.cpa,
        isActive: p.isActive,
        variations: p.variations,
        unit: p.unit,
        createdAt: p.createdAt
    }
}