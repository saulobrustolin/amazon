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
    <div className="flex flex-col gap-1.5">
      <div className="items-end">
        <Button className="w-fit" variant="outline" onClick={handleUpdate}>{query.isFetching ? <Spinner /> : 'Atualizar'}</Button>
      </div>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2.5">
          <h1 className="font-mono text-md font-medium underline">Indicadores dos últimos 30 dias</h1>
          <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Faturamento total (c/ comissão)</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? formatMoney(query.data.period.billing) : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Faturamento total (s/ comissão)</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? formatMoney(query.data.period.invoicing) : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Custo total</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? formatMoney(query.data.period.cost) : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Lucro bruto</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? formatMoney(query.data.period.grossProfit) : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Lucro líquido</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? formatMoney(query.data.period.netProfit) : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>ROI</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? `${query.data.period.roi.toFixed(2)}%` : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Margem</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? `${query.data.period.margin.toFixed(2)}%` : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Pagamento ciclo atual </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? formatMoney(query.data.period.nextPayment) : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>
        </div>
        <div className="flex flex-col gap-2.5">
          <h1 className="font-mono text-md font-medium underline">Indicadores de controle</h1>
          <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Balanço</CardDescription>
                <CardTitle className={cn("text-2xl font-semibold tabular-nums @[250px]/card:text-3xl", query.data && query.data.control.balance > 0 ? "text-green-400" : "text-destructive")}>
                  {query.data ? formatMoney(query.data.control.balance) : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Pedidos não atualizados</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? query.data.control.orderNotUpdated : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Gastos fixos</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? formatMoney(query.data.control.fixedExpenses) : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>
        </div>
        <div className="flex flex-col gap-2.5">
          <h1 className="font-mono text-md font-medium underline">Indicadores gerais</h1>
          <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Faturamento total (c/ comissão)</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? formatMoney(query.data.total.billing) : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Faturamento total (s/ comissão)</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? formatMoney(query.data.total.invoicing) : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Custo total</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? formatMoney(query.data.total.cost) : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Lucro bruto</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? formatMoney(query.data.total.grossProfit) : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Lucro líquido</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? formatMoney(query.data.total.netProfit) : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>ROI</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? `${query.data.total.roi.toFixed(2)}%` : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="@container/card">
              <CardHeader>
                <CardDescription>Margem</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {query.data ? `${query.data.total.margin.toFixed(2)}%` : <Spinner />}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
