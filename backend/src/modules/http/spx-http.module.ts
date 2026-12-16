import { Module } from '@nestjs/common';
import { HttpClientModule as NestHttpClientModule } from '@nestjs/http-client';

@Module({
    imports: [
        NestHttpClientModule.register({
            name: 'spx',
            baseUrl: 'https://spx.com.br/shipment/order/open/order/get_order_info',
            timeout: '45s',
        }),
    ],
    exports: [NestHttpClientModule],
})
export class SpxHttpModule { }