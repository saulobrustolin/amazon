import { Global, Module } from '@nestjs/common';
import { HttpClientModule as NestHttpClientModule } from '@nestjs/http-client';

@Global()
@Module({
    imports: [
        NestHttpClientModule.register({
            baseUrl: 'https://global.cainiao.com/global/detail.json',
            timeout: '45s',
        }),
    ],
    exports: [NestHttpClientModule],
})
export class GlobalHttpModule {}