import { Module } from '@nestjs/common';
import { HttpClientModule as NestHttpClientModule } from '@nestjs/http-client';

const webhookUrl = process.env.WEBHOOK_URL;
const envs = process.env;

if (!envs) {
    throw new Error('WEBHOOK_URL não foi definida!');
}

console.log('Webhook configurado:', envs);

@Module({
    imports: [
        NestHttpClientModule.register({
            name: 'webhook',
            baseUrl: webhookUrl,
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