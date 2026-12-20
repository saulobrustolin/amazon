"use client"

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { DashboardResponse } from "@/features/dashboard/types/dashboard.type"
import { Spinner } from "./ui/spinner"
import { cn, formatMoney } from "@/lib/utils"
import { queryClient } from "@/lib/query-client"
import { Button } from "./ui/button"
import type { UseQueryResult } from "@tanstack/react-query"

export function SectionCards({ query }: { query: UseQueryResult<DashboardResponse, Error> }) {
  const handleUpdate = () => {
    queryClient.invalidateQueries({ queryKey: ["dashboard"] })
  }

  return (
    <div className="flex flex-col gap-2">
      <Button className="w-fit" variant="outline" onClick={handleUpdate}>{query.isFetching ? <Spinner /> : 'Atualizar'}</Button>
      <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Balanço</CardDescription>
            <CardTitle className={cn("text-2xl font-semibold tabular-nums @[250px]/card:text-3xl", query.data && query.data.balance > 0 ? "text-green-400" : "text-destructive")}>
              {query.data ? formatMoney(query.data.balance) : <Spinner />}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Faturamento total</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {query.data ? formatMoney(query.data.invoicing) : <Spinner />}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Custo total</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {query.data ? formatMoney(query.data.cost) : <Spinner />}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Lucro total (bruto)</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {query.data ? formatMoney(query.data.grossProfit) : <Spinner />}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Gastos fixos</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {query.data ? formatMoney(query.data.fixedExpenses) : <Spinner />}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Lucro total (líquido)</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {query.data ? formatMoney(query.data.netProfit) : <Spinner />}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Pedidos não atualizados</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {query.data ? query.data.orderNotUpdated : <Spinner />}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>ROI</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {query.data ? `${query.data.roi.toFixed(2)}%` : <Spinner />}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Margem</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {query.data ? `${query.data.margin.toFixed(2)}%` : <Spinner />}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Pagamento à receber</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {query.data ? formatMoney(query.data.payment) : <Spinner />}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Pagamento ciclo atual </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {query.data ? formatMoney(query.data.nextPayment) : <Spinner />}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>
    </div>
  )
}
