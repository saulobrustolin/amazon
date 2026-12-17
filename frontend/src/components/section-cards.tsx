"use client"

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { DashboardResponse } from "@/features/dashboard/types/dashboard.type"
import { Spinner } from "./ui/spinner"
import { formatMoney } from "@/lib/utils"
import { queryClient } from "@/lib/query-client"
import { Button } from "./ui/button"

export function SectionCards({ data }: { data: DashboardResponse | undefined }) {
  const handleUpdate = () => {
    queryClient.invalidateQueries({ queryKey: ["dashboard"] })
  }

  return (
    <div className="flex flex-col gap-2">
      <Button className="w-fit" variant="outline" onClick={handleUpdate}>Atualizar</Button>
      <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Faturamento total</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {data ? formatMoney(data.invoicing) : <Spinner />}
            </CardTitle>
            {/* <CardAction>
              <Badge variant="outline">
                <RiArrowUpLine
                />
                +12.5%
              </Badge>
            </CardAction> */}
          </CardHeader>
          {/* <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Trending up this month{" "}
              <RiArrowUpLine className="size-4" />
            </div>
            <div className="text-muted-foreground">
              Visitors for the last 6 months
            </div>
          </CardFooter> */}
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Custo total</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {data ? formatMoney(data.cost) : <Spinner />}
            </CardTitle>
            {/* <CardAction>
              <Badge variant="outline">
                <RiArrowUpLine
                />
                +12.5%
              </Badge>
            </CardAction> */}
          </CardHeader>
          {/* <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Trending up this month{" "}
              <RiArrowUpLine className="size-4" />
            </div>
            <div className="text-muted-foreground">
              Visitors for the last 6 months
            </div>
          </CardFooter> */}
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Lucro total (bruto)</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {data ? formatMoney(data.grossProfit) : <Spinner />}
            </CardTitle>
            {/* <CardAction>
              <Badge variant="outline">
                <RiArrowUpLine
                />
                +12.5%
              </Badge>
            </CardAction> */}
          </CardHeader>
          {/* <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Strong user retention{" "}
              <RiArrowUpLine className="size-4" />
            </div>
            <div className="text-muted-foreground">Engagement exceed targets</div>
          </CardFooter> */}
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Gastos fixos</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {data ? formatMoney(data.fixedExpenses) : <Spinner />}
            </CardTitle>
            {/* <CardAction>
              <Badge variant="outline">
                <RiArrowUpLine
                />
                +12.5%
              </Badge>
            </CardAction> */}
          </CardHeader>
          {/* <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Strong user retention{" "}
              <RiArrowUpLine className="size-4" />
            </div>
            <div className="text-muted-foreground">Engagement exceed targets</div>
          </CardFooter> */}
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Lucro total (líquido)</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {data ? formatMoney(data.netProfit) : <Spinner />}
            </CardTitle>
            {/* <CardAction>
              <Badge variant="outline">
                <RiArrowUpLine
                />
                +12.5%
              </Badge>
            </CardAction> */}
          </CardHeader>
          {/* <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Strong user retention{" "}
              <RiArrowUpLine className="size-4" />
            </div>
            <div className="text-muted-foreground">Engagement exceed targets</div>
          </CardFooter> */}
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Pedidos não atualizados</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {data ? data.orderNotUpdated : <Spinner />}
            </CardTitle>
            {/* <CardAction>
              <Badge variant="outline">
                <RiArrowDownLine
                />
                -20%
              </Badge>
            </CardAction> */}
          </CardHeader>
          {/* <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Down 20% this period{" "}
              <RiArrowDownLine className="size-4" />
            </div>
            <div className="text-muted-foreground">
              Acquisition needs attention
            </div>
          </CardFooter> */}
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>ROI</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {data ? `${data.roi.toFixed(2)}%` : <Spinner />}
            </CardTitle>
            {/* <CardAction>
              <Badge variant="outline">
                <RiArrowUpLine
                />
                +4.5%
              </Badge>
            </CardAction> */}
          </CardHeader>
          {/* <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Steady performance increase{" "}
              <RiArrowUpLine className="size-4" />
            </div>
            <div className="text-muted-foreground">Meets growth projections</div>
          </CardFooter> */}
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Margem</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {data ? `${data.margin.toFixed(2)}%` : <Spinner />}
            </CardTitle>
            {/* <CardAction>
              <Badge variant="outline">
                <RiArrowUpLine
                />
                +4.5%
              </Badge>
            </CardAction> */}
          </CardHeader>
          {/* <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Steady performance increase{" "}
              <RiArrowUpLine className="size-4" />
            </div>
            <div className="text-muted-foreground">Meets growth projections</div>
          </CardFooter> */}
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Pagamento à receber</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {data ? formatMoney(data.payment) : <Spinner />}
            </CardTitle>
            {/* <CardAction>
              <Badge variant="outline">
                <RiArrowUpLine
                />
                +4.5%
              </Badge>
            </CardAction> */}
          </CardHeader>
          {/* <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Steady performance increase{" "}
              <RiArrowUpLine className="size-4" />
            </div>
            <div className="text-muted-foreground">Meets growth projections</div>
          </CardFooter> */}
        </Card>
        <Card className="@container/card">
          <CardHeader>
            <CardDescription>Pagamento ciclo atual </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {data ? formatMoney(data.nextPayment) : <Spinner />}
            </CardTitle>
            {/* <CardAction>
              <Badge variant="outline">
                <RiArrowUpLine
                />
                +4.5%
              </Badge>
            </CardAction> */}
          </CardHeader>
          {/* <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Steady performance increase{" "}
              <RiArrowUpLine className="size-4" />
            </div>
            <div className="text-muted-foreground">Meets growth projections</div>
          </CardFooter> */}
        </Card>
      </div>
    </div>
  )
}
