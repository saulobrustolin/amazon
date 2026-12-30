import { Body, Controller, Delete, Get, Param, Put, Query } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { PaginationQueryDto } from '../../utils/pagination.js';
import { IProduct } from './mappers/product.mapper.js';
import { UpsertProductDto } from './dto/upsert-product.dto.js';

@Controller('products')
export class ProductsController {
  constructor(private readonly service: ProductsService) {}

  @Get(':id')
  async find(@Param('id') id: number) {
    return await this.service.find(id);
  }

  @Get()
  async findAll(@Query() pagination: PaginationQueryDto) {
    return this.service.findAll(pagination);
  }

  @Put()
  async upsert(@Body() dto: UpsertProductDto): Promise<IProduct> {
    return await this.service.upsert(dto);
  }

  @Delete(':id')
  async delete(@Param('id') id: number) {
    return await this.service.delete(id);
  }
}
