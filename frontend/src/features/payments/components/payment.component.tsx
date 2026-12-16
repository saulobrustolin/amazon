import { Badge } from "@/components/ui/badge";
import { formatDate, formatMoney } from "@/lib/utils";

const itemClass =
  "flex w-full min-w-0 flex-col items-start gap-2 border-b p-4 text-sm leading-tight last-of-type:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"

export type PaymentItem = {
    id: string;
    description: string;
    type: 'expense' | 'income';
    paid: boolean;
    value: number;
    createdAt: string;
}

export function PaymentCard({ item }: { item: PaymentItem }) {
    return (
        <a href={`/payments/${item.id}`} target="_blank" rel="noopener noreferrer" className={itemClass}>
            <div className="flex w-full min-w-0 items-center gap-2">
                <span className="min-w-0 flex-1 truncate font-medium font-mono">{item.id}</span>
                <span className="shrink-0 text-xs">{formatDate(item.createdAt)}</span>
            </div>
            <span className="truncate">{item.description}</span>
            <div className="flex w-full min-w-0 items-center justify-between gap-2">
                <span className="font-semibold">{formatMoney(item.value)}</span>
                <Badge variant={item.type === 'income' ? 'success' : 'destructive'}>{item.type === 'income' ? 'Entrada' : 'Gasto'}</Badge>
            </div>
        </a>
    )
}