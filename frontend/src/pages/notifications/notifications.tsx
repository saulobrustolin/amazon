import { Field, FieldLabel } from "@/components/ui/field"
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { NotificationCard } from "@/features/notifications/components/notification.card"
import { useNotifications } from "@/features/notifications/hooks/use-notifications"
import { useState } from "react"

export const Notifications = () => {
    const [pagination, setPagination] = useState<{ pageIndex: number, pageSize: number }>({
        pageIndex: 1,
        pageSize: 10,
    })

    const notifications = useNotifications(pagination)
    const rows = notifications.data?.data ?? []
    const totalPages: number = notifications.data?.meta.totalPages ?? 1
    const isPreviousDisabled = pagination.pageIndex <= 1 || notifications.isLoading
    const isNextDisabled = pagination.pageIndex >= totalPages || notifications.isLoading

    return (
        <div className="flex flex-col gap-2">
            <div className="border">
                {notifications.isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="border-b p-4 last-of-type:border-b-0">
                            <Skeleton className="h-10 w-full" />
                        </div>
                    ))
                ) : notifications.isError ? (
                    <p className="p-8 text-center text-xs text-destructive">Não foi possível carregar as notificações</p>
                ) : rows.length === 0 ? (
                    <p className="p-8 text-center text-xs text-muted-foreground">Nenhuma notificação encontrada</p>
                ) : (
                    rows.map(n => <NotificationCard key={n.id} item={n} />)
                )}
            </div>
            <div className="flex justify-between">
                <Field orientation="horizontal" className="w-fit">
                    <FieldLabel htmlFor="select-rows-per-page">Linhas por página</FieldLabel>
                    <Select value={String(pagination.pageSize)} onValueChange={(v: string | null) => setPagination({ pageIndex: 1, pageSize: Number(v) || 10 })}>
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
                                aria-disabled={isPreviousDisabled}
                                className={isPreviousDisabled ? "pointer-events-none opacity-50" : ""}
                                onClick={() =>
                                    setPagination(p => ({
                                        ...p,
                                        pageIndex: Math.max(1, p.pageIndex - 1),
                                    }))
                                }
                            />
                        </PaginationItem>
                        <PaginationItem>
                            <PaginationNext
                                text="Próximo"
                                aria-disabled={isNextDisabled}
                                className={isNextDisabled ? "pointer-events-none opacity-50" : ""}
                                onClick={() =>
                                    setPagination(p => ({
                                        ...p,
                                        pageIndex: Math.min(totalPages, p.pageIndex + 1),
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
