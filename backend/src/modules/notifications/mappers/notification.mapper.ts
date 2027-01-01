import { Notification } from "../entities/notification.entity.js";

export interface INotification {
    id: string;
    title: string;
    description: string;
    read: boolean;
    url: string;
    createdAt: string;
}

export function toNotification(n: Notification): INotification {
    return {
        id: n.id,
        title: `${n.order.order} / ${n.order.product.name}`,
        description: `O pedido nº ${n.order.order} foi entregue. Acesse o painel para atualizar o código de rastreio.`,
        read: n.read,
        url: `https://sellercentral.amazon.com.br/orders-v3/order/${n.order.order}`,
        createdAt: n.createdAt.toISOString()
    }
}