import { SearchInput } from "@/components/search-input"
import { SupplierLink } from "@/components/supplier-link"
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldLabel } from "@/components/ui/field"
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { ProductForm, type FormMode } from "@/features/products/components/product.form"
import { suppliers } from "@/features/products/constants/suppliers"
import { useProducts } from "@/features/products/hooks/use-products"
import type { IProduct } from "@/features/products/types/product.type"
import { api } from "@/lib/api"
import { queryClient } from "@/lib/query-client"
import { formatMoney, type IInput } from "@/lib/utils"
import { RiAddLine } from "@remixicon/react"
import { MoreHorizontalIcon } from "lucide-react"
import { useEffect, useEffectEvent, useState } from "react"
import { useSearchParams } from "react-router"

type FormDialogState = {
    open: boolean
    mode: FormMode
    product: IProduct | null
    session: number
}

type DeleteDialogState = {
    open: boolean
    product: IProduct | null
}

const COLUMN_COUNT = 7

const labelOf = (items: IInput[], value: string) => items.find(i => i.value === value)?.label ?? value

const getErrorMessage = (err: unknown) => err instanceof Error ? err.message : "Erro inesperado"

const parseId = (value: string | null) => {
    const id = Number(value)
    return Number.isInteger(id) && id > 0 ? id : null
}

const fetchProduct = async (id: number) => (await api.get<IProduct>(`/products/${id}`)).data

export const Products = () => {
    const [pagination, setPagination] = useState<{ pageIndex: number, pageSize: number, query: string }>({
        pageIndex: 1,
        pageSize: 10,
        query: "",
    })
    const [formDialog, setFormDialog] = useState<FormDialogState>({
        open: false,
        mode: "create",
        product: null,
        session: 0,
    })
    const [deleteDialog, setDeleteDialog] = useState<DeleteDialogState>({
        open: false,
        product: null,
    })
    const [deleting, setDeleting] = useState(false)
    const [searchParams, setSearchParams] = useSearchParams()
    const productIdFromUrl = parseId(searchParams.get("id"))

    const products = useProducts(pagination)
    const rows: IProduct[] = products.data?.data ?? []
    const totalPages: number = products.data?.meta.totalPages ?? 1
    const isPreviousDisabled = pagination.pageIndex <= 1 || products.isLoading
    const isNextDisabled = pagination.pageIndex >= totalPages || products.isLoading

    const openForm = (mode: FormMode, product: IProduct | null = null) =>
        setFormDialog(d => ({ open: true, mode, product, session: d.session + 1 }))

    const clearProductIdFromUrl = () => {
        if (!searchParams.has("id")) return
        setSearchParams(params => {
            params.delete("id")
            return params
        }, { replace: true })
    }

    const closeForm = () => {
        setFormDialog(d => ({ ...d, open: false }))
        clearProductIdFromUrl()
    }

    const onProductFromUrlLoaded = useEffectEvent((product: IProduct) => openForm("edit", product))

    const onProductFromUrlFailed = useEffectEvent((err: unknown) => {
        toast.add({
            title: "Produto não encontrado",
            description: getErrorMessage(err),
            type: "error"
        })
        clearProductIdFromUrl()
    })

    useEffect(() => {
        if (productIdFromUrl === null) return
        let ignore = false
        queryClient
            .fetchQuery({
                queryKey: ["products", "detail", productIdFromUrl],
                queryFn: () => fetchProduct(productIdFromUrl),
            })
            .then(product => { if (!ignore) onProductFromUrlLoaded(product) })
            .catch(err => { if (!ignore) onProductFromUrlFailed(err) })
        return () => { ignore = true }
    }, [productIdFromUrl])

    const openDelete = (product: IProduct) => setDeleteDialog({ open: true, product })

    const closeDelete = () => setDeleteDialog(d => ({ ...d, open: false }))

    const handleDelete = async () => {
        const product = deleteDialog.product
        if (!product) return
        setDeleting(true)
        try {
            await api.delete(`/products/${product.id}`)
            toast.add({
                title: "Produto excluído",
                description: `O produto "${product.asin}" foi excluído`,
                type: "success"
            })
            closeDelete()
            if (rows.length === 1 && pagination.pageIndex > 1) {
                setPagination(p => ({ ...p, pageIndex: p.pageIndex - 1 }))
            }
            queryClient.invalidateQueries({ queryKey: ["products"] })
        } catch (err) {
            toast.add({
                title: "Erro ao excluir produto",
                description: getErrorMessage(err),
                type: "error"
            })
        } finally {
            setDeleting(false)
        }
    }

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
                <Button size="sm" onClick={() => openForm("create")}>
                    <RiAddLine />
                    Novo produto
                </Button>
                <SearchInput
                    label="Buscar produtos"
                    placeholder="Buscar por nome ou ASIN..."
                    searching={products.isPlaceholderData}
                    onSearch={query => setPagination(p => ({ ...p, pageIndex: 1, query }))}
                />
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>ASIN</TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>Custo</TableHead>
                        <TableHead>Preço</TableHead>
                        <TableHead>Margem líquida</TableHead>
                        <TableHead>Fornecedor</TableHead>
                        <TableHead>Ativo</TableHead>
                        <TableHead className="text-right"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {products.isLoading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                            <TableRow key={i}>
                                {Array.from({ length: COLUMN_COUNT }).map((_, j) => (
                                    <TableCell key={j}>
                                        <Skeleton className="h-5 w-full" />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    ) : rows.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={COLUMN_COUNT} className="h-24 text-center text-muted-foreground">
                                Nenhum produto encontrado
                            </TableCell>
                        </TableRow>
                    ) : (
                        rows.map(p => {
                            const margin = ((p.price - p.cost - (p.price * (p.comission / 100))) / p.price) * 100;

                            return (
                                <TableRow key={p.id}>
                                    <TableCell className="font-semibold font-mono">{p.asin}</TableCell>
                                    <TableCell className="truncate max-w-xs">{p.name}</TableCell>
                                    <TableCell>{formatMoney(p.cost)}</TableCell>
                                    <TableCell>{formatMoney(p.price)}</TableCell>
                                    <TableCell>
                                        <Badge variant={margin >= 25 ? "success" : "destructive"}>{margin.toFixed(2).replace('.', ',')}%</Badge>
                                    </TableCell>
                                    <TableCell><SupplierLink address={p.urlSupplier} label={labelOf(suppliers, p.supplier)} /></TableCell>
                                    <TableCell>
                                        <Badge variant={p.isActive ? "success" : "destructive"}>{p.isActive ? "Ativo" : "Inativo"}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8"><MoreHorizontalIcon /><span className="sr-only">Abrir menu</span></Button>} />
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => openForm("edit", p)}>
                                                    Editar
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => openForm("duplicate", p)}>
                                                    Duplicar
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem variant="destructive" onClick={() => openDelete(p)}>
                                                    Deletar
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            )
                        })
                    )}
                </TableBody>
            </Table>
            <div className="flex justify-between">
                <Field orientation="horizontal" className="w-fit">
                    <FieldLabel htmlFor="select-rows-per-page">Linhas por página</FieldLabel>
                    <Select value={String(pagination.pageSize)} onValueChange={(v: string | null) => setPagination(p => ({ ...p, pageIndex: 1, pageSize: Number(v) || 10 }))}>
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

            <Dialog open={formDialog.open} onOpenChange={(open: boolean) => { if (!open) closeForm() }}>
                <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
                    <ProductForm
                        key={formDialog.session}
                        mode={formDialog.mode}
                        product={formDialog.product}
                        onSaved={closeForm}
                    />
                </DialogContent>
            </Dialog>

            <AlertDialog open={deleteDialog.open} onOpenChange={(open: boolean) => { if (!deleting) setDeleteDialog(d => ({ ...d, open })) }}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Excluir produto?</AlertDialogTitle>
                        <AlertDialogDescription>
                            O produto <strong>{deleteDialog.product?.asin}</strong> será excluído permanentemente. Essa ação não pode ser desfeita.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
                        <Button variant="destructive" disabled={deleting} onClick={handleDelete}>
                            {deleting ? <Spinner /> : "Excluir"}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}