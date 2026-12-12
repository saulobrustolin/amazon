import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Expense } from './entities/expense.entity.js';
import { UpsertExpenseDto } from './dto/upsert-expense.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate, Paginated, PaginationQueryDto } from '../../utils/pagination.js';
import { IExpense, toExpense } from './mappers/expense.mapper.js';
import { validate } from 'class-validator';

@Injectable()
export class ExpensesService {
    constructor(
        @InjectRepository(Expense)
        private readonly repo: Repository<Expense>
    ) { }

    async upsert(dto: UpsertExpenseDto): Promise<IExpense> {
        const data = {
            description: dto.description,
            category: dto.category,
            value: dto.value,
            maturity: dto.maturity,
            recurrence: dto.recurrence,
            paid: dto.paid,
            obs: dto.obs
        }

        if (dto.id) {
            const existing = await this.repo.preload({ id: dto.id, ...data });

            if (!existing)
                throw new NotFoundException(`O gasto n°${dto.id} não foi encontrado`)

            const errors = await validate(dto, { groups: ['update'] });
            if (errors.length > 0) {
                throw new BadRequestException(errors);
            }

            return toExpense(await this.repo.save(existing));
        }

        const errors = await validate(dto, { groups: ['create'] });
        if (errors.length > 0) {
            throw new BadRequestException(errors);
        }

        const saved = await this.repo.save(
            this.repo.create(data),
        );

        return toExpense(saved);
    }

    async find(id: number): Promise<Expense> {
        const found = await this.repo.findOneBy({ id });
        if (!found) throw new NotFoundException('Gasto não encontrado');

        return found;
    }

    async findAll(pagination: PaginationQueryDto): Promise<Paginated<Expense>> {
        const result = await this.repo.findAndCount({
            skip: pagination.skip,
            take: pagination.limit,
            order: {
                id: 'ASC'
            },
        });

        return paginate(result, pagination)
    }
}
