import { Body, Controller, Get, Param, Put, Query } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { PaginationQueryDto } from '../../utils/pagination.js';
import { UpsertOrderDto } from './dto/upsert-order.entity.js';

@Controller('orders')
export class OrdersController {
    constructor(private readonly service: OrdersService) { }

    @Get(':id')
    async order(
        @Param('id') id: number
    ) {
        return await this.service.find(id);
    }

    @Get()
    async orders(
        @Query() query: PaginationQueryDto
    ) {
        return await this.service.findAll(query);
    }

    @Put()
    async upsert(@Body() dto: UpsertOrderDto) {
        return await this.service.upsert(dto);
    }
}
