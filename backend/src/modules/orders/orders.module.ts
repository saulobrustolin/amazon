import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { OrdersController } from './orders.controller.js';
import { CodeOrderService } from './schedulers/code.scheduler.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity.js';
import { CainiaoHttpModule } from '../http/cainiao-http.module.js';
import { WebhookHttpModule } from '../http/webhook-http.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Order]), CainiaoHttpModule, WebhookHttpModule],
  controllers: [OrdersController],
  providers: [OrdersService, CodeOrderService],
  exports: [CodeOrderService]
})
export class OrdersModule {}
