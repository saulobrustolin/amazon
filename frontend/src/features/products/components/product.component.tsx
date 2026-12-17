import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/utils";

const itemClass =
  "flex w-full min-w-0 flex-col items-start gap-2 border-b p-4 text-sm leading-tight last-of-type:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"

export type ProductItem = {
    id: string;
    asin: string;
    name: string;
    cost: number;
    price: number;
    isActive: boolean;
    createdAt: string;
}

export function ProductCard({ item }: { item: ProductItem }) {
    return (
        <a href={`/products?id=${item.id}`} target="_blank" rel="noopener noreferrer" className={itemClass}>
            <div className="flex w-full min-w-0 items-center justify-between gap-2">
                <span className="text-xs font-mono">{item.createdAt}</span>
                <Badge variant={item.isActive ? 'success' : 'destructive'}>{item.isActive ? 'Ativo' : 'Inativo'}</Badge>
            </div>
            <span className="truncate max-w-full">{item.name}</span>
            <div className="flex w-full min-w-0 items-center justify-between gap-2">
                <span className="font-semibold">{formatMoney(item.cost)}</span>
                <span className="font-semibold">{formatMoney(item.price)}</span>
            </div>
        </a>
    )
}