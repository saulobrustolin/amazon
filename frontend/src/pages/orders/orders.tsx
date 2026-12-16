import type { NewOrder } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldLabel } from "@/components/ui/field"
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import type { Order } from "@/features/orders/entities/order.entity"
import { useOrders } from "@/features/orders/hooks/use-orders"
import { api } from "@/lib/api"
import { queryClient } from "@/lib/query-client"
import { diffInDays, formatMoney } from "@/lib/utils"
import { MoreHorizontalIcon } from "lucide-react"
import { useState } from "react"

export const Orders = () => {
    const [pagination, setPagination] = useState<{ pageIndex: number, pageSize: number }>({
        pageIndex: 1,
        pageSize: 10,
    })

    const orders = useOrders(pagination);

    // const handleUpsert = async (order: Order | NewOrder) => {
    //     await api.put('/orders', order)
    //         .then(() => {
    //             toast.add({
    //                 title: "Pedido criado",
    //                 description: ""
    //             });
    //             queryClient.invalidateQueries({ queryKey: ['orders'] });
    //         })
    //         .catch(err => toast.add({
    //             title: 'Pedido falhou',
    //             description: err
    //         }));
    // }

    // const handleDelete = async (order: Order) => {
    //     await api.delete(`/orders/${order.id}`)
    //         .then(() => {
    //             toast.add({
    //                 title: "Deleção concluída",
    //                 description: `Pedido nº${order.id} foi excluída`
    //             });
    //             queryClient.invalidateQueries({ queryKey: ['orders'] });
    //         })
    //         .catch(err => toast.add({
    //             title: "Erro na deleção do pedido",
    //             description: err
    //         }));
    // }

    return (
        <div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Nome</TableHead>
                        <TableHead>Código</TableHead>
                        <TableHead>Preço</TableHead>
                        <TableHead>Custo</TableHead>
                        <TableHead>Comissão</TableHead>
                        <TableHead>Entregue</TableHead>
                        <TableHead className="text-right"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {orders.isLoading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                            <TableRow key={i}>
                                {Array.from({ length: 6 }).map((_, j) => (
                                    <TableCell key={j}>
                                        <Skeleton className="h-5 w-full" />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    ) : (
                        orders.data?.data.map(o => (
                            <TableRow key={o.id}>
                                <TableCell className="font-medium truncate max-w-xs">{o.name}</TableCell>
                                <TableCell className="font-mono font-semibold">{o.code}</TableCell>
                                <TableCell>{formatMoney(o.price)}</TableCell>
                                <TableCell>{formatMoney(o.cost)}</TableCell>
                                <TableCell>{(o.comission * 100).toFixed(1)}%</TableCell>
                                {o.deliveredOn ? (
                                    <TableCell>Entregue à {diffInDays(new Date(), new Date(o.deliveredOn))} dias</TableCell>
                                ) : (
                                    <TableCell>-</TableCell>
                                )}
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8"><MoreHorizontalIcon /><span className="sr-only">Open menu</span></Button>} />
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem>Editar</DropdownMenuItem>
                                            <DropdownMenuItem>Duplicar</DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem variant="destructive">
                                                Deletar
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
            <div className="flex justify-between">
                <Field orientation="horizontal" className="w-fit">
                    <FieldLabel htmlFor="select-rows-per-page">Linhas por página</FieldLabel>
                    <Select defaultValue="25" value={String(pagination.pageSize)} onValueChange={v => setPagination({ pageIndex: 1, pageSize: Number(v) })}>
                        <SelectTrigger className="w-20" id="select-rows-per-page">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent align="start">
                            <SelectGroup>
                                <SelectItem value="10">10</SelectItem>
                                <SelectItem value="25">25</SelectItem>
                                <SelectItem value="50">50</SelectItem>
                                <SelectItem value="100">100</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </Field>
                <Pagination className="mx-0 w-auto">
                    <PaginationContent>
                        <PaginationItem>
                            <PaginationPrevious
                                text="Voltar"
                                aria-disabled={pagination.pageIndex <= 1 || orders.isLoading}
                                className={
                                    pagination.pageIndex <= 1 || orders.isLoading
                                        ? "pointer-events-none opacity-50"
                                        : ""
                                }
                                onClick={() =>
                                    setPagination(p => ({
                                        ...p,
                                        pageIndex: Math.max(1, p.pageIndex - 1)
                                    }))
                                }
                            />
                        </PaginationItem>

                        <PaginationItem>
                            <PaginationNext
                                text="Próximo"
                                aria-disabled={
                                    pagination.pageIndex >= (orders.data?.meta.totalPages ?? 1) || orders.isLoading
                                }
                                className={
                                    pagination.pageIndex >= (orders.data?.meta.totalPages ?? 1) || orders.isLoading
                                        ? "pointer-events-none opacity-50"
                                        : ""
                                }
                                onClick={() =>
                                    setPagination(p => ({
                                        ...p,
                                        pageIndex: Math.min(
                                            orders.data?.meta.totalPages ?? 1,
                                            p.pageIndex + 1
                                        )
                                    }))
                                }
                            />
                        </PaginationItem>
                    </PaginationContent>
                </Pagination>
            </div>
        </div>
    )
}