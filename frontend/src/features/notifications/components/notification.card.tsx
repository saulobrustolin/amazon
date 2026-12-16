import { formatDate } from "@/lib/utils"

const itemClass =
  "flex w-full min-w-0 flex-col items-start gap-2 border-b p-4 text-sm leading-tight last-of-type:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"

export type NotificationItem = {
  id: string
  title: string
  description: string
  createdAt: string
  read: boolean
  url: string
}

export function NotificationCard({ item }: { item: NotificationItem }) {
  return (
    <a href={item.url} className={itemClass}>
      <div className="flex w-full min-w-0 items-center gap-2">
        {!item.read && <span className="size-2 shrink-0 rounded-full bg-primary" />}
        <span className="min-w-0 flex-1 truncate font-medium">{item.title}</span>
        <span className="shrink-0 text-xs text-muted-foreground">{formatDate(item.createdAt)}</span>
      </div>
      <p className="line-clamp-2 text-muted-foreground">{item.description}</p>
    </a>
  )
}