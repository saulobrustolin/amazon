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

        const where: FindOptionsWhere<Product>[] | undefined = term ? [{ name: ILike(term) }, ...(Number.isInteger(Number(query)) ? [{ id: Number(query) }] : [])] : undefined;

        const result = await this.repo.findAndCount({
            where,
            skip: pagination.skip,
            take: pagination.limit,
            order: {
                name: 'DESC',
                id: 'ASC'
            }
        });

        return paginate(result, pagination);
    }

    async upsert(dto: UpsertProductDto): Promise<IProduct> {
        const data = {
            asin: dto.asin,
            name: dto.name,
            urlAmazon: dto.urlAmazon,
            urlSupplier: dto.urlSupplier,
            supplier: dto.supplier,
            cost: dto.cost,
            price: dto.price,
            comission: dto.comission,
            cpa: dto.cpa,
            isActive: dto.isActive,
            variantions: dto.variantions,
            unit: dto.unit
        }

        if (dto.id) {
            const existing = await this.repo.preload({ id: dto.id, ...data });

            if (!existing)
                throw new NotFoundException(`O produto n°${dto.id} não foi encontrado`)

            const errors = await validate(dto, { groups: ['update'] });
            if (errors.length > 0) {
                throw new BadRequestException(errors);
            }

            return toProduct(await this.repo.save(existing));
        }

        const errors = await validate(dto, { groups: ['create'] });
        if (errors.length > 0) {
            throw new BadRequestException(errors);
        }

        const saved = await this.repo.save(
            this.repo.create(data),
        );

        return toProduct(saved);
    }
}
