import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { Order } from './entities/order.entity.js';
import { paginate, Paginated, PaginationQueryDto } from '../../utils/pagination.js';
import { UpsertOrderDto } from './dto/upsert-order.entity.js';
import { IOrder, toOrder } from './mappers/order.mapper.js';
import { validate } from 'class-validator';
import { Product } from '../products/entities/product.entity.js';

@Injectable()
export class OrdersService {
    constructor(
        @InjectRepository(Order)
        private readonly repo: Repository<Order>,

        @InjectRepository(Product)
        private readonly productRepo: Repository<Product>,
    ) { }

    async find(id: number) {
        const found = await this.repo.findOneBy({ id });
        if (!found) throw new NotFoundException("Não foi encontrado essa ordem");

        return found;
    }

    async findAll(pagination: PaginationQueryDto): Promise<Paginated<IOrder>> {
        const query = pagination.query?.trim();
        const term = query ? `%${query.replace(/[\\%_]/g, '\\$&')}%` : undefined;

        const where: FindOptionsWhere<Order>[] | undefined = term ? [{ order: ILike(term) }, { product: { name: ILike(term) } }] : undefined;

        const result = await this.repo.findAndCount({
            where,
            skip: pagination.skip,
            take: pagination.limit,
            order: {
                deliveredOn: 'DESC',
                createdAt: 'DESC',
                id: 'DESC'
            },
            relations: { product: true }
        });

        return paginate(result, pagination, toOrder);
    }

    async upsert(dto: UpsertOrderDto): Promise<IOrder> {
        const product = await this.productRepo.findOneBy({ id: dto.product });
        if (!product) throw new BadRequestException("O endereço do produto é inválido");

        const data = {
            submissionDate: dto.submissionDate,
            cost: dto.cost,
            price: dto.price,
            comission: dto.comission ? dto.comission * 100 : undefined,
            supplier: dto.supplier,
            code: dto.code,
            updatedCode: dto.updatedCode,
            client: dto.client,
            order: dto.order,
            product
        }

        if (dto.id) {
            const existing = await this.repo.preload({ id: dto.id, ...data });

            if (!existing)
                throw new NotFoundException(`O pedido n°${dto.id} não encontrada`);
            
            const errors = await validate(dto, { groups: ['update'] });
            if (errors.length > 0) {
                throw new BadRequestException(errors);
            }

            return toOrder(await this.repo.save(existing));
        }

        const errors = await validate(dto, { groups: ['create'] });
        if (errors.length > 0) {
            throw new BadRequestException(errors);
        }

        const saved = await this.repo.save(
            this.repo.create(data),
        );

        return toOrder(saved);
    }

    async delete(id: number) {
        await this.repo.delete({ id });
    }
}
