import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity.js';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { IProduct, toProduct } from './mappers/product.mapper.js';
import { paginate, Paginated, PaginationQueryDto } from '../../utils/pagination.js';
import { UpsertProductDto } from './dto/upsert-product.dto.js';
import { validate } from 'class-validator';

@Injectable()
export class ProductsService {
    constructor(
        @InjectRepository(Product)
        private readonly repo: Repository<Product>
    ) { }

    async find(id: number) {
        const found = await this.repo.findOneBy({ id });
        if (!found)
            throw new NotFoundException("Não foi encontrado nenhum produto com este identificador");

        return toProduct(found);
    }

    async findAll(pagination: PaginationQueryDto): Promise<Paginated<Product>> {
        const query = pagination.query?.trim();
        const term = query ? `%${query.replace(/[\\%_]/g, '\\$&')}%` : undefined;

        const where: FindOptionsWhere<Product>[] | undefined = term ? [{ name: ILike(term) }, { asin: ILike(term) }] : undefined;

        const result = await this.repo.findAndCount({
            where,
            skip: pagination.skip,
            take: pagination.limit,
            order: {
                updatedAt: 'DESC',
                createdAt: 'DESC',
                name: 'DESC',
            }
        });

        return paginate(result, pagination);
    }


    async upsert(dto: UpsertProductDto): Promise<IProduct> {
        const isUpdate = dto.id !== undefined;

        const errors = await validate(dto, {
            groups: [isUpdate ? 'update' : 'create'],
            whitelist: true,
        });

        if (errors.length > 0) {
            throw new BadRequestException(errors);
        }

        const {
            id,
            ...data
        } = dto;

        if (isUpdate) {
            const existing = await this.repo.preload({
                id,
                ...data,
            });

            if (!existing) {
                throw new NotFoundException(
                    `O produto n°${id} não foi encontrado`
                );
            }
            const saved = await this.repo.save(existing);

            return toProduct(saved);
        }

        const saved = await this.repo.save(
            this.repo.create(data)
        );

        return toProduct(saved);
    }

    async delete(id: number) {
        await this.repo.delete({ id });
    }
}
