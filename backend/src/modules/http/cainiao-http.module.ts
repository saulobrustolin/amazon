import { Module } from '@nestjs/common';
import { HttpClientModule as NestHttpClientModule } from '@nestjs/http-client';

@Module({
    imports: [
        NestHttpClientModule.register({
            name: 'cainiao',
            baseUrl: 'https://global.cainiao.com/global/detail.json',
            timeout: '45s',
        }),
    ],
    exports: [NestHttpClientModule],
})
export class CainiaoHttpModule {}