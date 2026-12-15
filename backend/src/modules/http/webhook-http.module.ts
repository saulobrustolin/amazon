import { Module } from '@nestjs/common';
import { HttpClientModule as NestHttpClientModule } from '@nestjs/http-client';

@Module({
    imports: [
        NestHttpClientModule.register({
            name: 'webhook',
            baseUrl: process.env.WEBHOOK_URL || 'https://google.com',
            timeout: '45s',
        }),
    ],
    exports: [NestHttpClientModule],
})
export class WebhookHttpModule {
    constructor() {
        console.log('Estaremos utilizando o endereço de webhook:', process.env.WEBHOOK_URL);
    }
}