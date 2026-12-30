import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { useProducts } from "@/features/products/hooks/use-products"
import type { IProduct } from "@/features/products/types/product.type"
import { api } from "@/lib/api"
import { queryClient } from "@/lib/query-client"
import { formatMoney, type IInput } from "@/lib/utils"
import { RiAddLine } from "@remixicon/react"
import { MoreHorizontalIcon } from "lucide-react"
import { useEffect, useEffectEvent, useState, type ChangeEvent, type SubmitEvent } from "react"
import { useSearchParams } from "react-router"

type ProductInput = Omit<IProduct, "id" | "createdAt">
type UpsertProduct = ProductInput & { id?: number }

type FormMode = "create" | "edit" | "duplicate"

type ProductFormValues = {
    asin: string
    name: string
    urlSupplier: string
    supplier: string
    cost: string
    price: string
    comission: string
    isActive: boolean
    variations: string
    unit: string
}

type TextFieldKey = "asin" | "name" | "urlSupplier" | "cost" | "price" | "comission" | "variations" | "unit"
type SelectFieldKey = "supplier"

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

const DEFAULT_SUPPLIER = "shopee"

const suppliers: IInput[] = [
    {
        label: 'Shopee',
        value: 'shopee'
    },
    {
        label: 'Aliexpress',
        value: 'aliexpress'
    },
];

const labelOf = (items: IInput[], value: string) => items.find(i => i.value === value)?.label ?? value

const FORM_COPY: Record<FormMode, { title: string, description: string, submit: string }> = {
    create: {
        title: "Novo produto",
        description: "Preencha os dados para cadastrar um novo produto.",
        submit: "Criar produto",
    },
    edit: {
        title: "Editar produto",
        description: "Altere os dados e salve para atualizar o produto.",
        submit: "Salvar alterações",
    },
    duplicate: {
        title: "Duplicar produto",
        description: "Revise os dados copiados antes de criar o novo produto.",
        submit: "Criar cópia",
    },
}

const toFormValues = (p: IProduct | null): ProductFormValues => ({
    asin: p?.asin ?? "",
    name: p?.name ?? "",
    urlSupplier: p?.urlSupplier ?? "",
    supplier: p?.supplier ?? DEFAULT_SUPPLIER,
    cost: p ? String(p.cost) : "",
    price: p ? String(p.price) : "",
    comission: p ? String(p.comission) : "",
    isActive: p?.isActive ?? true,
    variations: p?.variations ?? "",
    unit: p ? String(p.unit) : "1",
})

const toProductInput = (values: ProductFormValues): ProductInput => {
    const variations = values.variations.trim()
    return {
        asin: values.asin.trim(),
        name: values.name.trim(),
        urlSupplier: values.urlSupplier.trim(),
        supplier: values.supplier,
        cost: Number(values.cost),
        price: Number(values.price),
        comission: Number(values.comission),
        isActive: values.isActive,
        variations: variations === "" ? null : variations,
        unit: Number(values.unit),
    }
}

const getErrorMessage = (err: unknown) => err instanceof Error ? err.message : "Erro inesperado"

const parseId = (value: string | null) => {
    const id = Number(value)
    return Number.isInteger(id) && id > 0 ? id : null
}

const fetchProduct = async (id: number) => (await api.get<IProduct>(`/products/${id}`)).data

type ProductFormProps = {
    mode: FormMode
    product: IProduct | null
    saving: boolean
    onSubmit: (values: ProductInput) => void
}

const ProductForm = ({ mode, product, saving, onSubmit }: ProductFormProps) => {
    const [values, setValues] = useState<ProductFormValues>(() => toFormValues(product))
    const copy = FORM_COPY[mode]

    const bind = (key: TextFieldKey) => ({
        id: `product-${key}`,
        name: key,
        value: values[key],
        onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            const value = e.target.value
            setValues(v => ({ ...v, [key]: value }))
        },
    })

    const bindSelect = (key: SelectFieldKey) => ({
        value: values[key],
        onValueChange: (value: string | null) => {
            if (value) setValues(v => ({ ...v, [key]: value }))
        },
    })

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        onSubmit(toProductInput(values))
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <DialogHeader>
                <DialogTitle>{copy.title}</DialogTitle>
                <DialogDescription>{copy.description}</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3">
                <Field>
                    <FieldLabel htmlFor="product-asin">ASIN</FieldLabel>
                    <Input placeholder="Digite o ASIN" {...bind("asin")} required />
                </Field>
                <Field>
                    <FieldLabel htmlFor="product-name">Nome</FieldLabel>
                    <Input placeholder="Digite o nome" {...bind("name")} required />
                </Field>
                <Field>
                    <FieldLabel htmlFor="product-supplier">Fornecedor</FieldLabel>
                    <Select items={suppliers} {...bindSelect("supplier")}>
                        <SelectTrigger id="product-supplier" className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Fornecedores</SelectLabel>
                                {suppliers.map((item) => (
                                    <SelectItem key={item.value} value={item.value}>
                                        {item.label}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </Field>
                <Field>
                    <FieldLabel htmlFor="product-urlSupplier">URL do fornecedor</FieldLabel>
                    <Input placeholder="Digite o endereço do fornecedor" {...bind("urlSupplier")} required />
                </Field>
                <Field>
                    <FieldLabel htmlFor="product-cost">Custo</FieldLabel>
                    <Input
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0"
                        placeholder="0,00"
                        {...bind("cost")}
                        required
                    />
                </Field>
                <Field>
                    <FieldLabel htmlFor="product-price">Preço</FieldLabel>
                    <Input
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0"
                        placeholder="0,00"
                        {...bind("price")}
                        required
                    />
                </Field>
                <Field>
                    <FieldLabel htmlFor="product-comission">Comissão</FieldLabel>
                    <Input
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0"
                        max="100"
                        placeholder="0,00"
                        {...bind("comission")}
                        required
                    />
                </Field>
                <Field>
                    <FieldLabel htmlFor="product-unit">Unidades por venda</FieldLabel>
                    <Input
                        type="number"
                        inputMode="numeric"
                        step="1"
                        min="1"
                        placeholder="Digite o número de unidades por venda"
                        {...bind("unit")}
                        required
                    />
                </Field>
                <Field className="col-span-2">
                    <FieldLabel htmlFor="product-variations">Variantes</FieldLabel>
                    <Textarea placeholder="Digite as variantes" {...bind("variations")} />
                </Field>
                <Field orientation="horizontal" className="col-span-2">
                    <Checkbox
                        id="product-isActive"
                        checked={values.isActive}
                        onCheckedChange={(checked: boolean | "indeterminate") => setValues(v => ({ ...v, isActive: checked === true }))}
                    />
                    <FieldLabel htmlFor="product-isActive">Ativo</FieldLabel>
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

export const Products = () => {
    const [pagination, setPagination] = useState<{ pageIndex: number, pageSize: number }>({
        pageIndex: 1,
        pageSize: 10,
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
    const [saving, setSaving] = useState(false)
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

    const handleUpsert = async (product: UpsertProduct) => {
        const isUpdate = product.id !== undefined
        setSaving(true)
        try {
            await api.put("/products", product)
            toast.add({
                title: isUpdate ? "Produto atualizado" : "Produto criado",
                description: `O produto "${product.asin}" foi salvo com sucesso`,
                type: "success"
            })
            closeForm()
            queryClient.invalidateQueries({ queryKey: ["products"] })
        } catch (err) {
            toast.add({
                title: isUpdate ? "Falha ao atualizar produto" : "Falha ao criar produto",
                description: getErrorMessage(err),
                type: "error"
            })
        } finally {
            setSaving(false)
        }
    }

    const handleFormSubmit = (values: ProductInput) => {
        const id = formDialog.mode === "edit" ? formDialog.product?.id : undefined
        handleUpsert(id !== undefined ? { ...values, id } : values)
    }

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
            <div className="flex items-center gap-1.5">
                <Button size="sm" onClick={() => openForm("create")}>
                    <RiAddLine />
                    Novo produto
                </Button>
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
                                    <TableCell>{labelOf(suppliers, p.supplier)}</TableCell>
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

            <Dialog open={formDialog.open} onOpenChange={(open: boolean) => { if (!open) closeForm() }}>
                <DialogContent className="sm:max-w-xl">
                    <ProductForm
                        key={formDialog.session}
                        mode={formDialog.mode}
                        product={formDialog.product}
                        saving={saving}
                        onSubmit={handleFormSubmit}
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