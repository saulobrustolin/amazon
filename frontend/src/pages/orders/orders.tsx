import { SearchInput } from "@/components/search-input"
import { SupplierLink } from "@/components/supplier-link"
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import type { Order } from "@/features/orders/entities/order.entity"
import { useOrders } from "@/features/orders/hooks/use-orders"
import type { IOrder } from "@/features/orders/types/order.type"
import { useProducts } from "@/features/products/hooks/use-products"
import { api } from "@/lib/api"
import { queryClient } from "@/lib/query-client"
import { diffInDays, formatMoney, useDebouncedValue } from "@/lib/utils"
import { RiAddLine, RiExternalLinkLine } from "@remixicon/react"
import { MoreHorizontalIcon } from "lucide-react"
import { useState, type ChangeEvent, type SubmitEvent } from "react"

type OrderInput = Omit<Order, "id" | "createdAt" | "updatedAt" | "deliveredOn" | "status">
type UpsertOrder = OrderInput & { id?: number }

type FormMode = "create" | "edit" | "duplicate"

type OrderFormValues = {
    product: number;
    code: string
    client: string
    order: string
    supplier: string
    submissionDate: string
    price: string
    cost: string
    comission: string
    updatedCode: boolean
}

type TextFieldKey = Exclude<keyof OrderFormValues, "updatedCode">

type FormDialogState = {
    open: boolean
    mode: FormMode
    order: IOrder | null
    session: number
}

type DeleteDialogState = {
    open: boolean
    order: IOrder | null
}

const COLUMN_COUNT = 10

const SELLER_ORDER_URL = "https://sellercentral.amazon.com.br/orders-v3/order"

const FORM_COPY: Record<FormMode, { title: string, description: string, submit: string }> = {
    create: {
        title: "Novo pedido",
        description: "Preencha os dados para cadastrar um novo pedido.",
        submit: "Criar pedido",
    },
    edit: {
        title: "Editar pedido",
        description: "Altere os dados e salve para atualizar o pedido.",
        submit: "Salvar alterações",
    },
    duplicate: {
        title: "Duplicar pedido",
        description: "Revise os dados copiados antes de criar o novo pedido.",
        submit: "Criar cópia",
    },
}

const toDateInput = (value: string | null | undefined) => value ? value.slice(0, 10) : "";

const todayInput = () => {
    const d = new Date()
    const month = String(d.getMonth() + 1).padStart(2, "0")
    const day = String(d.getDate()).padStart(2, "0")
    return `${d.getFullYear()}-${month}-${day}`
}

const toFormValues = (order: IOrder | null): OrderFormValues => ({
    product: order?.product || 1,
    code: order?.code ?? "",
    client: order?.client ?? "",
    order: order?.order ?? "",
    supplier: order?.supplier ?? "",
    submissionDate: order ? toDateInput(order?.submissionDate) : todayInput(),
    price: order ? String(order.price) : "",
    cost: order ? String(order.cost) : "",
    comission: order ? String(Number((order.comission * 100).toFixed(2))) : "",
    updatedCode: order?.updatedCode ?? false,
})

const toOrderInput = (values: OrderFormValues): OrderInput => ({
    product: values.product,
    code: values.code.trim(),
    client: values.client.trim(),
    order: values.order.trim(),
    supplier: values.supplier.trim(),
    submissionDate: values.submissionDate,
    price: Number(values.price),
    cost: Number(values.cost),
    comission: Number(values.comission) / 100,
    updatedCode: values.updatedCode,
})

const getErrorMessage = (err: unknown) => err instanceof Error ? err.message : "Erro inesperado"

type OrderFormProps = {
    mode: FormMode
    order: IOrder | null
    saving: boolean
    onSubmit: (values: OrderInput) => void
}

type ProductOption = { id: number; name: string }

const OrderForm = ({ mode, order, saving, onSubmit }: OrderFormProps) => {
    const [values, setValues] = useState<OrderFormValues>(() => toFormValues(order));
    const [productsParams, setProductsParams] = useState<{ pageIndex: number, pageSize: number, query?: string }>({ pageIndex: 1, pageSize: 5 })
    const debouncedProductQuery = useDebouncedValue(productsParams.query, 300);
    const copy = FORM_COPY[mode];

    const products = useProducts({ pageIndex: productsParams.pageIndex, pageSize: productsParams.pageSize, query: debouncedProductQuery ? debouncedProductQuery.trim() : undefined, });
    const [selectedProduct, setSelectedProduct] = useState<ProductOption | null>(
        order ? { id: order.product, name: order.name } : null
    )

    const productOptions: ProductOption[] =
        products.data?.data.map(p => ({ id: p.id, name: p.name })) ?? []

    const bind = (key: TextFieldKey) => ({
        id: `order-${key}`,
        name: key,
        value: values[key],
        onChange: (e: ChangeEvent<HTMLInputElement>) => {
            const value = e.target.value
            setValues(v => ({ ...v, [key]: value }))
        },
    });

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        onSubmit(toOrderInput(values))
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <DialogHeader>
                <DialogTitle>{copy.title}</DialogTitle>
                <DialogDescription>{copy.description}</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3">
                <Field className="col-span-2">
                    <FieldLabel htmlFor="order-product">Produto</FieldLabel>
                    <Combobox
                        name="product"
                        required
                        items={productOptions}
                        filter={null}
                        value={selectedProduct}
                        onValueChange={(item: ProductOption | null) => {
                            setSelectedProduct(item)
                            setValues(v => ({ ...v, product: item?.id ?? 0 }))
                        }}
                        onInputValueChange={(text: string) => setProductsParams(p => ({ ...p, query: text }))}
                        isItemEqualToValue={(a: ProductOption, b: ProductOption) => a.id === b.id}
                        itemToStringLabel={(item: ProductOption) => item.name}
                        itemToStringValue={(item: ProductOption) => String(item.id)}
                    >
                        <ComboboxInput id="order-product" placeholder="Selecione o produto" autoFocus />
                        <ComboboxContent>
                            <ComboboxEmpty>
                                {products.isFetching ? "Buscando..." : "Nenhum item foi encontrado."}
                            </ComboboxEmpty>
                            <ComboboxList>
                                {(item: ProductOption) => (
                                    <ComboboxItem key={item.id} value={item}>
                                        {item.name}
                                    </ComboboxItem>
                                )}
                            </ComboboxList>
                        </ComboboxContent>
                    </Combobox>
                </Field>
                <Field>
                    <FieldLabel htmlFor="order-code">Código</FieldLabel>
                    <Input placeholder="Digite o código de rastreio" {...bind("code")} required />
                </Field>
                <Field>
                    <FieldLabel htmlFor="order-order">Pedido</FieldLabel>
                    <Input placeholder="Digite o código do pedido na Amazon" {...bind("order")} />
                </Field>
                <Field>
                    <FieldLabel htmlFor="order-client">Cliente</FieldLabel>
                    <Input placeholder="Digite a cidade do cliente" {...bind("client")} />
                </Field>
                <Field>
                    <FieldLabel htmlFor="order-supplier">Fornecedor</FieldLabel>
                    <Input placeholder="Digite o endereço do fornecedor" {...bind("supplier")} />
                </Field>
                <Field>
                    <FieldLabel htmlFor="order-submissionDate">Data de envio</FieldLabel>
                    <Input {...bind("submissionDate")} type="date" required />
                </Field>
                <Field>
                    <FieldLabel htmlFor="order-price">Preço</FieldLabel>
                    <Input placeholder="Digite o preço de venda" {...bind("price")} type="number" inputMode="decimal" min="0" step="0.01" required />
                </Field>
                <Field>
                    <FieldLabel htmlFor="order-cost">Custo</FieldLabel>
                    <Input placeholder="Digite o custo do produto" {...bind("cost")} type="number" inputMode="decimal" min="0" step="0.01" required />
                </Field>
                <Field>
                    <FieldLabel htmlFor="order-comission">Comissão (%)</FieldLabel>
                    <Input placeholder="Digite a comissão de venda" {...bind("comission")} type="number" inputMode="decimal" min="0" max="100" step="0.01" required />
                </Field>
                <Field orientation="horizontal" className="col-span-2">
                    <Checkbox
                        id="order-updatedCode"
                        checked={values.updatedCode}
                        onCheckedChange={(checked: boolean | "indeterminate") => setValues(v => ({ ...v, updatedCode: checked === true }))}
                    />
                    <FieldLabel htmlFor="order-updatedCode">Código atualizado</FieldLabel>
                </Field>
            </div>
            <DialogFooter>
                <DialogClose render={<Button type="button" variant="outline" disabled={saving} />}>
                    Cancelar
                </DialogClose>
                <Button type="submit" disabled={saving}>
                    {saving ? <Spinner /> : copy.submit}
                </Button>
            </DialogFooter>
        </form>
    )
}

export const Orders = () => {
    const [pagination, setPagination] = useState<{ pageIndex: number, pageSize: number, query: string }>({
        pageIndex: 1,
        pageSize: 10,
        query: "",
    })
    const [formDialog, setFormDialog] = useState<FormDialogState>({
        open: false,
        mode: "create",
        order: null,
        session: 0,
    })
    const [deleteDialog, setDeleteDialog] = useState<DeleteDialogState>({
        open: false,
        order: null,
    })
    const [deleting, setDeleting] = useState(false)
    const [saving, setSaving] = useState(false)

    const orders = useOrders(pagination)
    const rows: IOrder[] = orders.data?.data ?? []
    const totalPages: number = orders.data?.meta.totalPages ?? 1
    const isPreviousDisabled = pagination.pageIndex <= 1 || orders.isLoading
    const isNextDisabled = pagination.pageIndex >= totalPages || orders.isLoading

    const openForm = (mode: FormMode, order: IOrder | null = null) =>
        setFormDialog(d => ({ open: true, mode, order, session: d.session + 1 }));

    const closeForm = () => setFormDialog(d => ({ ...d, open: false }))

    const openDelete = (order: IOrder) => setDeleteDialog({ open: true, order })

    const closeDelete = () => setDeleteDialog(d => ({ ...d, open: false }))

    const handleUpsert = async (order: UpsertOrder) => {
        const isUpdate = order.id !== undefined
        setSaving(true);
        try {
            await api.put("/orders", order)
            toast.add({
                title: isUpdate ? "Pedido atualizado" : "Pedido criado",
                description: `O pedido ${order.code} foi salvo com sucesso`,
                type: "success"
            })
            closeForm()
            queryClient.invalidateQueries({ queryKey: ["orders"] })
        } catch (err) {
            toast.add({
                title: isUpdate ? "Falha ao atualizar pedido" : "Falha ao criar pedido",
                description: getErrorMessage(err),
                type: "error"
            })
        } finally {
            setSaving(false);
        }
    }

    const handleFormSubmit = (values: OrderInput) => {
        const id = formDialog.mode === "edit" ? formDialog.order?.id : undefined
        handleUpsert(id !== undefined ? { ...values, id } : values)
    }

    const handleDelete = async () => {
        const order = deleteDialog.order
        if (!order) return
        setDeleting(true)
        try {
            await api.delete(`/orders/${order.id}`)
            toast.add({
                title: "Pedido excluído",
                description: `O pedido ${order.code} foi excluído`,
                type: "success"
            })
            closeDelete()
            if (rows.length === 1 && pagination.pageIndex > 1) {
                setPagination(p => ({ ...p, pageIndex: p.pageIndex - 1 }))
            }
            queryClient.invalidateQueries({ queryKey: ["orders"] })
        } catch (err) {
            toast.add({
                title: "Erro ao excluir pedido",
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
                    Novo pedido
                </Button>
                <SearchInput
                    label="Buscar pedidos"
                    placeholder="Buscar por pedido ou produto..."
                    searching={orders.isPlaceholderData}
                    onSearch={query => setPagination(p => ({ ...p, pageIndex: 1, query }))}
                />
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Pedido</TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>Código</TableHead>
                        <TableHead>Fornecedor</TableHead>
                        <TableHead>Preço</TableHead>
                        <TableHead>Custo</TableHead>
                        <TableHead>Comissão</TableHead>
                        <TableHead>Margem líquida</TableHead>
                        <TableHead>Entregue</TableHead>
                        <TableHead className="text-right"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {orders.isLoading ? (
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
                                Nenhum pedido encontrado
                            </TableCell>
                        </TableRow>
                    ) : (
                        rows.map(o => {
                            const margin = ((o.price - o.cost - (o.price * o.comission)) / o.price) * 100;
                            
                            return (
                                <TableRow key={o.id}>
                                    <TableCell className="font-semibold font-mono">
                                        <div className="flex items-center gap-2">
                                            {o.order}
                                            <Button
                                                variant="outline"
                                                size="icon-xs"
                                                title="Ver pedido na Amazon"
                                                aria-label={`Ver pedido ${o.order} na Amazon`}
                                                onClick={() => window.open(`${SELLER_ORDER_URL}/${encodeURIComponent(o.order)}`, "_blank", "noopener,noreferrer")}
                                            >
                                                <RiExternalLinkLine />
                                            </Button>
                                        </div>
                                    </TableCell>
                                    <TableCell className="truncate max-w-xs">{o.name}</TableCell>
                                    <TableCell className="font-mono font-semibold">{o.code}</TableCell>
                                    <TableCell><SupplierLink address={o.supplier} /></TableCell>
                                    <TableCell>{formatMoney(o.price)}</TableCell>
                                    <TableCell>{formatMoney(o.cost)}</TableCell>
                                    <TableCell>{(o.comission * 100).toFixed(1)}%</TableCell>
                                    <TableCell>
                                        <Badge variant={margin >= 25 ? "success" : "destructive"}>{margin.toFixed(2).replace('.', ',')}%</Badge>
                                    </TableCell>
                                    <TableCell>
                                        {o.deliveredOn
                                            ? `Entregue há ${diffInDays(new Date(), new Date(o.deliveredOn))} dias`
                                            : "-"}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8"><MoreHorizontalIcon /><span className="sr-only">Abrir menu</span></Button>} />
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => openForm("edit", o)}>
                                                    Editar
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => openForm("duplicate", o)}>
                                                    Duplicar
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem variant="destructive" onClick={() => openDelete(o)}>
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

            <Dialog open={formDialog.open} onOpenChange={(open: boolean) => setFormDialog(d => ({ ...d, open }))}>
                <DialogContent className="sm:max-w-xl">
                    <OrderForm
                        key={formDialog.session}
                        mode={formDialog.mode}
                        order={formDialog.order}
                        saving={saving}
                        onSubmit={handleFormSubmit}
                    />
                </DialogContent>
            </Dialog>

            <AlertDialog open={deleteDialog.open} onOpenChange={(open: boolean) => setDeleteDialog(d => ({ ...d, open }))}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Excluir pedido?</AlertDialogTitle>
                        <AlertDialogDescription>
                            O pedido {deleteDialog.order?.code} será excluído permanentemente. Essa ação não pode ser desfeita.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
                        <Button variant="destructive" disabled={deleting} onClick={handleDelete}>
                            {deleting ? "Excluindo..." : "Excluir"}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}