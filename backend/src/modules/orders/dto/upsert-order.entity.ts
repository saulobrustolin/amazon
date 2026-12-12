import { IsBoolean, IsDateString, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length, MaxLength } from "class-validator";

export class UpsertOrderDto {

    @IsOptional()
    @IsNumber()
    id: number;

    @IsOptional({ groups: ['update'] })
    @IsString({ groups: ['create'] })
    @MaxLength(255, { message: 'O nome deve ter no máximo 255 caracteres' })
    @IsNotEmpty({
        message: 'O nome é obrigatório',
        groups: ['create']
    })
    name: string;

    @IsDateString({}, { groups: ['create', 'update'] })
    @IsNotEmpty({
        message: 'A data de envio é obrigatória',
        groups: ['create']
    })
    submissionDate: string;

    @IsOptional({ groups: ['update'] })
    @IsNumber({}, { groups: ['create'] })
    @IsPositive({ groups: ['create'] })
    @IsNotEmpty({ message: 'O custo é obrigatório', groups: ['create'] })
    cost: number;

    @IsOptional({ groups: ['update'] })
    @IsNumber({}, { groups: ['create', 'update'] })
    @IsPositive({ groups: ['create', 'update'] })
    price: number;

    @IsOptional({ groups: ['update'] })
    @IsNumber({}, { groups: ['create', 'update'] })
    @IsPositive({ groups: ['create', 'update'] })
    comission: number;

    @IsOptional({ groups: ['update'] })
    @IsString({ groups: ['create', 'update'] })
    @IsNotEmpty({ message: 'O endereço do fornecedor é obrigatório', groups: ['create', 'update'] })
    supplier: string;

    @IsOptional({ groups: ['update'] })
    @IsString({ groups: ['create', 'update'] })
    @Length(13, undefined, { message: 'O código deve ter pelo menos 13 caracteres', groups: ['create', 'update'] })
    code: string;

    @IsOptional({ groups: ['update'] })
    @IsBoolean({ groups: ['create', 'update'] })
    updatedCode: boolean;

    @IsOptional({ groups: ['update'] })
    @IsString({ groups: ['create', 'update'] })
    @IsNotEmpty({ message: 'O cliente é obrigatório', groups: ['create', 'update'] })
    client: string;

    @IsOptional({ groups: ['update'] })
    @IsString({ groups: ['create', 'update'] })
    @IsNotEmpty({ message: 'O endereço do pedido é obrigatório', groups: ['create', 'update'] })
    urlOrder: string;

    @IsOptional({ groups: ['update'] })
    @IsDateString({}, { groups: ['create', 'update'] })
    deliveredOn: string;
}