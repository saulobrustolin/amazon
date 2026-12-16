import { Badge } from "@/components/ui/badge"
import { diffInDays } from "@/lib/utils"

const itemClass =
  "flex w-full min-w-0 flex-col items-start gap-2 border-b p-4 text-sm leading-tight last-of-type:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"

export type OrderItem = {
  id: string
  title: string
  date: string
  order: string
  status: "delivered" | "delivering"
  deliveredOn?: string
  url: string
}

export function OrderCard({ item }: { item: OrderItem }) {
  return (
    <a href={item.url} target="_blank" rel="noopener noreferrer" className={itemClass}>
      <div className="flex w-full min-w-0 items-center gap-2">
        <span className="min-w-0 flex-1 truncate font-medium font-mono">{item.order}</span>
        <span className="shrink-0 text-xs">{item.date}</span>
      </div>
      <span className="truncate max-w-full">{item.title}</span>
      <div className="flex w-full min-w-0 items-center justify-between gap-2">
        <Badge className="text-xs" variant={item.status === "delivered" ? "success" : "pending"}>
          {item.status === "delivered" ? "Entregue" : "Enviado"}
        </Badge>
        {item.deliveredOn && (
          <span className="shrink-0 text-xs">Entregue à {diffInDays(new Date(), new Date(item.deliveredOn))} dias</span>
        )}
      </div>
    </a>
  )
}