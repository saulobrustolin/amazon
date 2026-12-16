import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { OrdersController } from './orders.controller.js';
import { CodeOrderService } from './schedulers/code.scheduler.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity.js';
import { CainiaoHttpModule } from '../http/cainiao-http.module.js';
import { WebhookHttpModule } from '../http/webhook-http.module.js';
import { TrackingOrderShopeeService } from './schedulers/tracking-order-shopee.scheduler.service.js';
import { SpxHttpModule } from '../http/spx-http.module.js';
import { Notification } from '../notifications/entities/notification.entity.js';
import { Product } from '../products/entities/product.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Order, Notification, Product]), CainiaoHttpModule, WebhookHttpModule, SpxHttpModule],
  controllers: [OrdersController],
  providers: [OrdersService, CodeOrderService, TrackingOrderShopeeService],
  exports: [CodeOrderService, TrackingOrderShopeeService]
})
export class OrdersModule {}
