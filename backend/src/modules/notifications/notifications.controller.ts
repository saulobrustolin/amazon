import { Controller, Get, HttpCode, Param, Put, Query } from '@nestjs/common';
import { NotificationsService } from './notifications.service.js';
import { PaginationQueryDto } from '../../utils/pagination.js';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get()
  @HttpCode(200)
  async notifications(
    @Query() query: PaginationQueryDto
  ) {
    return await this.service.findAll(query);
  }

  @Put(':id')
  @HttpCode(204)
  async notificationReaded(
    @Param('id') id: string
  ) {
    return await this.service.notificationReaded(id);
  }
}
