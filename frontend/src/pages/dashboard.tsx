import { DataTable, type NewOrder } from "@/components/data-table";
import { SectionCards } from "@/components/section-cards";
import { toast } from "@/components/ui/toast";
import { useDashboard } from "@/features/dashboard/hooks/use-dashboard";
import type { Order } from "@/features/orders/entities/order.entity";
import { useOrders } from "@/features/orders/hooks/use-orders";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/query-client";
import { useState } from "react";

export default function Dashboard() {
    const [pagination, setPagination] = useState<{ pageIndex: number, pageSize: number }>({
        pageIndex: 0,
        pageSize: 10,
    })

    const orders = useOrders(pagination);
    const dashboard = useDashboard();

    const handleUpsert = async (order: Order | NewOrder) => {
        await api.put('/orders', order)
            .then(() => {
                toast.add({
                    title: "Pedido criado",
                    description: ""
                });
                queryClient.invalidateQueries({ queryKey: ['orders'] });
            })
            .catch(err => toast.add({
                title: 'Pedido falhou',
                description: err
            }));
    }

    const handleDelete = async (order: Order) => {
        await api.delete(`/orders/${order.id}`)
            .then(() => {
                toast.add({
                    title: "Deleção concluída",
                    description: `Pedido nº${order.id} foi excluída`
                });
                queryClient.invalidateQueries({ queryKey: ['orders'] });
            })
            .catch(err => toast.add({
                title: "Erro na deleção do pedido",
                description: err
            }));
    }

    return (
        <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                    <SectionCards data={dashboard.data} />
                    <DataTable
                        data={orders.data?.data ?? []}
                        rowCount={orders.data?.meta.total ?? 0}
                        isLoading={orders.isLoading || orders.isFetching}
                        pagination={pagination}
                        setPagination={setPagination}
                        onUpsert={handleUpsert}
                        onDelete={handleDelete} />
                </div>
            </div>
        </div>
    )
}