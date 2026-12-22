import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Repository } from "typeorm";
import { Order } from "../entities/order.entity.js";
import { HttpClient, InjectHttpClient } from "@nestjs/http-client";
import { CodeResponseDto, StatusCode } from "./dto/code-response.dto.js";

@Injectable()
export class CodeOrderService {
    constructor(
        @InjectRepository(Order)
        private readonly ordersRepository: Repository<Order>,

        @InjectHttpClient('cainiao')
        private readonly cainiaoHttp: HttpClient,

        @InjectHttpClient('webhook')
        private readonly webhookHttp: HttpClient,
    ) { }
    private readonly logger = new Logger(CodeOrderService.name);

    private batchSize(): number {
        const n = Number(process.env.BATCH);

        return Number.isInteger(n) && n > 0 ? n : 50;
    }

    @Cron(
        '10 0,3,6,9,12,15,18,21,22 * * *', {
        timeZone: 'America/Sao_Paulo',
        waitForCompletion: true,
    })
    async handleUpdateOrderCron(): Promise<void> {
        const orders = (await this.ordersRepository.find({
            where: {
                updatedCode: true,
                deliveredOn: IsNull(),
            },
            select: { code: true }
        }));
        const codes = orders.map(o => o.code);
        if (!codes.length) return;

        const batchSize = this.batchSize();
        const batches: string[][] = [];
        for (let i = 0; i < codes.length; i += batchSize) {
            batches.push(codes.slice(i, i + batchSize))
        }

        const results = await Promise.all(
            batches.map(async (b, idx) => {
                try {
                    const res = await this.cainiaoHttp.get<CodeResponseDto>('', {
                        query: {
                            mailNos: b.join(','),
                            lang: 'en-US',
                            language: 'en-US',
                        },
                    });
                    console.log(res);
                    if (!res.data.success) return [];
                    return res.data.data.filter(
                        (i) => i.status === StatusCode.Delivered,
                    );
                } catch (error) {
                    this.logger.error(`[ORDER CRON CODE] Falha no lote ${idx + 1}`, error);
                    return [];
                }
            }),
        );

        const delivered = results.flat();

        const updates = await Promise.all(
            delivered.map(i =>
                this.ordersRepository.update(
                    { code: i.mailNo },
                    { deliveredOn: i.latestTrace.timeStr.slice(0, 10) }
                )));

        const updated = updates.reduce((sum, r) => sum + (r.affected ?? 0), 0);

        this.logger.debug(`[ORDER CRON CODE] Foram atualizados ${updated} códigos.`);
        if (updated) {
            void this.webhookHttp.post('/', {
                json: {
                    title: 'amazon / códigos',
                    body: `foram atualizados ${updated} códigos`,
                    ttl: 600
                }
            })
                .catch(error => {
                    this.logger.error('[ORDER CRON CODE] Erro ao enviar webhook', error);
                });
        }
    }
}