import { Body, Controller, Get, Param, Put, Query } from '@nestjs/common';
import { PaymentsService } from './payments.service.js';
import { PaginationQueryDto } from '../../utils/pagination.js';
import { UpsertPaymentDto } from './dto/upsert-payment.dto.js';
import { IPayment } from './mappers/payment.mapper.js';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}

  @Put()
  async upsert(@Body() dto: UpsertPaymentDto): Promise<IPayment> {
    return await this.service.upsert(dto);
  }

  @Get(':id')
  async find(@Param('id') id: number) {
    return await this.service.find(id);
  }

  @Get()
  async findAll(@Query() pagination: PaginationQueryDto) {
    return this.service.findAll(pagination);
  }
}
