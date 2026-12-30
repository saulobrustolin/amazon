import { IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from "class-validator";
import { Supplier } from "../entities/product.entity.js";

export class UpsertProductDto {

    @IsOptional({ groups: ['update'] })
    @IsNumber({}, { groups: ['update'] })
    id: number;

    @IsOptional({ groups: ['update'] })
    @IsString({ groups: ['create', 'update'] })
    asin: string;

    @IsOptional({ groups: ['update'] })
    @IsString({ groups: ['create', 'update'] })
    @IsNotEmpty({ groups: ['create', 'update'] })
    name: string;

    @IsOptional({ groups: ['create', 'update'] })
    @IsString({ groups: ['create', 'update'] })
    @IsNotEmpty({ groups: ['create', 'update'] })
    urlAmazon?: string;

    @IsOptional({ groups: ['update'] })
    @IsString({ groups: ['create', 'update'] })
    @IsNotEmpty({ groups: ['create', 'update'] })
    urlSupplier: string;

    @IsOptional({ groups: ['update'] })
    @IsEnum(Supplier, { groups: ['create', 'update'] })
    supplier: Supplier;

    @IsOptional({ groups: ['update'] })
    @IsPositive({ groups: ['create', 'update'] })
    @IsNumber({}, { groups: ['create', 'update'] })
    cost: number;

    @IsOptional({ groups: ['update'] })
    @IsPositive({ groups: ['create', 'update'] })
    @IsNumber({}, { groups: ['create', 'update'] })
    price: number;

    @IsOptional({ groups: ['update'] })
    @IsPositive({ groups: ['create', 'update'] })
    @IsNumber({}, { groups: ['create', 'update'] })
    comission: number;

    @IsOptional({ groups: ['create', 'update'] })
    @IsNotEmpty({ groups: ['create', 'update'] })
    @IsNumber({}, { groups: ['create', 'update'] })
    cpa?: number;

    @IsOptional({ groups: ['update'] })
    @IsBoolean({ groups: ['create', 'update'] })
    isActive: boolean;

    @IsOptional({ groups: ['create', 'update'] })
    @IsNotEmpty({ groups: ['create', 'update'] })
    @IsString({ groups: ['create', 'update'] })
    variantions?: string;

    @IsOptional({ groups: ['update'] })
    @IsNotEmpty({ groups: ['create', 'update'] })
    @IsNumber({}, { groups: ['create', 'update'] })
    unit: number;
}