import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { Payment } from './entities/payment.entity.js';
import { UpsertPaymentDto } from './dto/upsert-payment.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate, Paginated, PaginationQueryDto } from '../../utils/pagination.js';
import { IPayment, toPayment } from './mappers/payment.mapper.js';
import { validate } from 'class-validator';

@Injectable()
export class PaymentsService {
    constructor(
        @InjectRepository(Payment)
        private readonly repo: Repository<Payment>
    ) { }

    async upsert(dto: UpsertPaymentDto): Promise<IPayment> {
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

            return toPayment(await this.repo.save(existing));
        }

        const errors = await validate(dto, { groups: ['create'] });
        if (errors.length > 0) {
            throw new BadRequestException(errors);
        }

        const saved = await this.repo.save(
            this.repo.create(data),
        );

        return toPayment(saved);
    }

    async find(id: number): Promise<Payment> {
        const found = await this.repo.findOneBy({ id });
        if (!found) throw new NotFoundException('Gasto não encontrado');

        return found;
    }

    async findAll(pagination: PaginationQueryDto): Promise<Paginated<Payment>> {
        const query = pagination.query?.trim();
        const term = query ? `%${query.replace(/[\\%_]/g, '\\$&')}%` : undefined;

        const where: FindOptionsWhere<Payment>[] | undefined = term ? [{ description: ILike(term) }, ...(Number.isInteger(Number(query)) ? [{ id: Number(query) }] : [])] : undefined;

        const result = await this.repo.findAndCount({
            where,
            skip: pagination.skip,
            take: pagination.limit,
            order: {
                createdAt: 'DESC',
                description: 'DESC',
                id: 'DESC'
            },
        });

        return paginate(result, pagination)
    }

    async delete(id: number): Promise<void> {
        await this.repo.delete({ id });
    }
}
