import { DataTable } from "@/components/data-table";
import { SectionCards } from "@/components/section-cards";
import { useDashboard } from "@/features/dashboard/hooks/use-dashboard";
import { useOrders } from "@/features/orders/hooks/use-orders";
import { useState } from "react";

export default function Dashboard() {
    const [pagination, setPagination] = useState<{ pageIndex: number, pageSize: number }>({
        pageIndex: 0,
        pageSize: 10,
    })

    const orders = useOrders(pagination);
    const dashboard = useDashboard();

    return (
        <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                    <SectionCards data={dashboard.data} />
                    <DataTable data={orders.data?.data ?? []} rowCount={orders.data?.meta.total ?? 0} isLoading={orders.isLoading || orders.isFetching} pagination={pagination} setPagination={setPagination} />
                </div>
            </div>
        </div>
    )
}