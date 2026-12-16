import { Module } from '@nestjs/common';
import { UsersModule } from './modules/users/users.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './modules/auth/auth.module.js';
import { AuthenticationModule } from '@nestjs/authentication';
import { PaymentsModule } from './modules/payments/payments.module.js';
import { OrdersModule } from './modules/orders/orders.module.js';
import { ProductsModule } from './modules/products/products.module.js';
import { CodesModule } from './modules/codes/codes.module.js';
import { ScheduleModule } from '@nestjs/schedule';
import { getAllowedOrigins } from './config/origins.js';
import { DashboardModule } from './modules/dashboard/dashboard.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000,
          limit: 10,
        },
      ],
    }),
    AuthenticationModule.forRoot({
      session: {
        absoluteTtl: '14d',
        idleTtl: '3d',
        trustedOrigins: getAllowedOrigins(),
        cookie: { secure: process.env.COOKIE_SECURE !== 'false' }, },
        allowInMemoryStorage: true,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: config.get('NODE_ENV') !== 'production',
        migrations: ['src/database/migrations/*.ts']
      }),
    }),
    ScheduleModule.forRoot(),
    UsersModule,
    AuthModule,
    PaymentsModule,
    OrdersModule,
    ProductsModule,
    CodesModule,
    DashboardModule,
    NotificationsModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule { }
