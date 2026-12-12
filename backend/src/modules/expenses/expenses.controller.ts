import { Body, Controller, Get, Param, Put, Query } from '@nestjs/common';
import { ExpensesService } from './expenses.service.js';
import { UpsertExpenseDto } from './dto/upsert-expense.dto.js';
import { PaginationQueryDto } from '../../utils/pagination.js';
import { IExpense } from './mappers/expense.mapper.js';

@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Put()
  async upsert(@Body() dto: UpsertExpenseDto): Promise<IExpense> {
    return await this.expensesService.upsert(dto);
  }

  @Get(':id')
  async find(@Param('id') id: number) {
    return await this.expensesService.find(id);
  }

  @Get()
  async findAll(@Query() pagination: PaginationQueryDto) {
    return this.expensesService.findAll(pagination);
  }
}
