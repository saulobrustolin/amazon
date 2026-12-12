import { IsBoolean, IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator";
import { Category, Recurrence } from "../entities/expense.entity.js";

export class UpsertExpenseDto {

    @IsOptional({ groups: ['update'] })
    @IsNumber({}, { groups: ['update'] })
    id: number;

    @IsOptional({ groups: ['update'] })
    @IsString({ groups: ['create', 'update'] })
    @IsNotEmpty({ message: 'A descrição é obrigatória', groups: ['create', 'update'] })
    description: string;

    @IsOptional({ groups: ['update'] })
    @IsNotEmpty({ message: 'Uma categoria é obrigatória', groups: ['create', 'update'] })
    @IsEnum(Category, { message: args => `Não existe a categoria '${args.value}'`, groups: ['create', 'update'] })
    category: Category;

    @IsOptional({ groups: ['update'] })
    @Min(0, { message: 'O valor não pode ser zero', groups: ['create', 'update'] })
    value: number;

    @IsOptional({ groups: ['update'] })
    @IsBoolean({ groups: ['create', 'update'] })
    paid: boolean;

    @IsOptional({ groups: ['update'] })
    @IsEnum(Recurrence, { message: 'A recorrência é obrigatória', groups: ['create', 'update'] })
    recurrence: Recurrence;

    @IsOptional({ groups: ['update'] })
    @IsString({ groups: ['create', 'update'] })
    obs: string;

    @IsOptional({ groups: ['update'] })
    @IsNotEmpty({ message: 'O vencimento é obrigatório', groups: ['create', 'update'] })
    @IsDateString({ strict: true }, { message: 'O vencimento deve estar no formato AAAA-MM-DD', groups: ['create', 'update'] })
    maturity: string;
}