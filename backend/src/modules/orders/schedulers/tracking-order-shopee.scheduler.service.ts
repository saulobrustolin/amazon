import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Order } from "../entities/order.entity.js";
import { ILike, IsNull, Repository } from "typeorm";
import { HttpClient, InjectHttpClient } from "@nestjs/http-client";
import { Cron } from "@nestjs/schedule";
import { TrackingOrderShopeeDto } from "./dto/tracking-order-shopee.dto.js";
import { Notification, TypeNotification } from "../../notifications/entities/notification.entity.js";

@Injectable()
export class TrackingOrderShopeeService {
    constructor(
        @InjectRepository(Order)
        private readonly repo: Repository<Order>,

        @InjectRepository(Notification)
        private readonly notificationRepo: Repository<Notification>,

        @InjectHttpClient('spx')
        private readonly spxHttp: HttpClient,

        @InjectHttpClient('webhook')
        private readonly webhookHttp: HttpClient,
    ) { }
    private readonly logger = new Logger(TrackingOrderShopeeService.name);

    @Cron(
        '0 0,12 * * *', {
        timeZone: 'America/Sao_Paulo',
        waitForCompletion: true,
    })
    async handleTrackingOrderShopeeService(): Promise<void> {
        const orders = (await this.repo.find({
            where: {
                supplier: ILike('%shopee.com.br/%'),
                deliveredOn: IsNull(),
                code: ILike('BR%')
            }
        }));
        const ordersMapper = new Map(
            orders.map(o => [o.code, o])
        );

        const codes = orders.map(o => o.code);
        if (!codes.length) return;

        const results: { code: string, delivered: boolean, time: number }[] = await Promise.all(
            codes.map(async (code, idx) => {
                try {
                    const res = await this.spxHttp.get<TrackingOrderShopeeDto>('', {
                        query: {
                            'spx_tn': code,
                            'language_code': 'pt'
                        }
                    });

                    if (!res.ok) {
                        this.logger.error(`[TRACKING ORDER SHOPEE CRON] O código ${code} retornou erro da API`);

                        return {
                            code,
                            delivered: false,
                            time: 0
                        }
                    };

                    const trackingInfo = res.data.data.sls_tracking_info.records;

                    return {
                        code,
                        delivered: trackingInfo[0].tracking_name.toLocaleLowerCase() === 'delivered',
                        time: trackingInfo[0].actual_time
                    }
                } catch (error) {
                    this.logger.error(`[TRACKING ORDER SHOPEE CRON] Falha no lote ${idx + 1}`, error);

                    return {
                        code,
                        delivered: false,
                        time: 0
                    };
                }
            }),
        );

        const deliveredOrders = results.filter(i => i.delivered);

        if (deliveredOrders.length) {
            void this.webhookHttp.post('/', {
                json: {
                    title: 'amazon / entregas de pedidos shopee',
                    body: `foram entregues ${deliveredOrders.length} pedidos da shopee`,
                    ttl: 600
                }
            })
                .catch(error => {
                    this.logger.error('[TRACKING ORDER SHOPEE CRON] Erro ao enviar webhook', error);
                });
        }

        await Promise.all(
            deliveredOrders.map(async (o) => {
                const order = ordersMapper.get(o.code);

                if (!order) {
                    this.logger.error(
                        `[TRACKING ORDER SHOPEE CRON] Não foi encontrado a ordem com o código ${o.code}`
                    );
                    return;
                }

                order.deliveredOn = new Date(o.time * 1000)
                    .toLocaleDateString('en-CA', {
                        timeZone: 'America/Sao_Paulo'
                    });

                const notification = this.notificationRepo.create({
                    order,
                    type: TypeNotification.DELIVERED
                });

                await Promise.all([
                    this.repo.save(order),
                    this.notificationRepo.save(notification)
                ]);
            })
        );

        this.logger.debug(`[TRACKING ORDER SHOPEE CRON] Foram entregues ${deliveredOrders.length} pedidos da shopee`);
    }
}