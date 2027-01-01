import { SearchInput } from "@/components/search-input"
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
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
import type { Payment } from "@/features/payments/entities/payment.entity"
import { usePayments } from "@/features/payments/hooks/use-expense"
import type { IPayment } from "@/features/payments/types/payment.type"
import { api } from "@/lib/api"
import { queryClient } from "@/lib/query-client"
import { formatDate, formatMoney, type IInput } from "@/lib/utils"
import { RiAddLine } from "@remixicon/react"
import { MoreHorizontalIcon } from "lucide-react"
import { useEffect, useEffectEvent, useState, type ChangeEvent, type SubmitEvent } from "react"
import { useSearchParams } from "react-router"

type PaymentInput = Omit<Payment, "id">
type UpsertPayment = PaymentInput & { id?: number }

type FormMode = "create" | "edit" | "duplicate"

type Category = "ferramenta" | "entrada"
type Recurrency = "unico" | "anual" | "diario" | "semanal"

type PaymentFormValues = {
    description: string
    category: Category
    value: string
    maturity: string
    recurrency: Recurrency
    paid: boolean
    obs: string
}

type TextFieldKey = "description" | "value" | "maturity" | "obs"
type SelectFieldKey = "category" | "recurrency"

type FormDialogState = {
    open: boolean
    mode: FormMode
    payment: IPayment | null
    session: number
}

type DeleteDialogState = {
    open: boolean
    payment: IPayment | null
}

const COLUMN_COUNT = 6

const categories: IInput[] = [
    {
        label: 'Ferramenta',
        value: 'ferramenta'
    },
    {
        label: 'Entrada',
        value: 'entrada'
    },
];

const recurrencies: IInput[] = [
    {
        label: 'Único',
        value: 'unico'
    },
    {
        label: 'Anual',
        value: 'anual'
    },
    {
        label: 'Diário',
        value: 'diario'
    },
    {
        label: 'Semanal',
        value: 'semanal'
    },
];

const labelOf = (items: IInput[], value: string) => items.find(i => i.value === value)?.label ?? value

const FORM_COPY: Record<FormMode, { title: string, description: string, submit: string }> = {
    create: {
        title: "Novo pagamento",
        description: "Preencha os dados para cadastrar um novo pagamento.",
        submit: "Criar pagamento",
    },
    edit: {
        title: "Editar pagamento",
        description: "Altere os dados e salve para atualizar o pagamento.",
        submit: "Salvar alterações",
    },
    duplicate: {
        title: "Duplicar pagamento",
        description: "Revise os dados copiados antes de criar o novo pagamento.",
        submit: "Criar cópia",
    },
}

const toFormValues = (p: IPayment | null): PaymentFormValues => ({
    description: p?.description ?? "",
    category: p?.category ?? "ferramenta",
    value: p ? String(p.value) : "",
    maturity: p?.maturity ? p?.maturity.slice(0, 10) : "",
    recurrency: p?.recurrence ?? "unico",
    paid: p?.paid ?? false,
    obs: p?.obs ?? "",
})

const toPaymentInput = (values: PaymentFormValues): PaymentInput => ({
    description: values.description.trim(),
    category: values.category,
    value: Number(values.value),
    maturity: values.maturity,
    recurrence: values.recurrency,
    paid: values.paid,
    obs: values.obs.trim() || null,
})

const getErrorMessage = (err: unknown) => err instanceof Error ? err.message : "Erro inesperado"

const parseId = (value: string | null) => {
    const id = Number(value)
    return Number.isInteger(id) && id > 0 ? id : null
}

const fetchPayment = async (id: number) => (await api.get<IPayment>(`/payments/${id}`)).data

type PaymentFormProps = {
    mode: FormMode
    payment: IPayment | null
    saving: boolean
    onSubmit: (values: PaymentInput) => void
}

const PaymentForm = ({ mode, payment, saving, onSubmit }: PaymentFormProps) => {
    const [values, setValues] = useState<PaymentFormValues>(() => toFormValues(payment))
    const copy = FORM_COPY[mode]

    const bind = (key: TextFieldKey) => ({
        id: `payment-${key}`,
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
        onSubmit(toPaymentInput(values))
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <DialogHeader>
                <DialogTitle>{copy.title}</DialogTitle>
                <DialogDescription>{copy.description}</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3">
                <Field>
                    <FieldLabel htmlFor="payment-description">Descrição</FieldLabel>
                    <Input placeholder="Digite a descrição" {...bind("description")} required />
                </Field>
                <Field>
                    <FieldLabel htmlFor="payment-category">Categoria</FieldLabel>
                    <Select items={categories} {...bindSelect("category")}>
                        <SelectTrigger id="payment-category" className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Categorias</SelectLabel>
                                {categories.map((item) => (
                                    <SelectItem key={item.value} value={item.value}>
                                        {item.label}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </Field>
                <Field>
                    <FieldLabel htmlFor="payment-value">Preço</FieldLabel>
                    <Input
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0"
                        placeholder="0,00"
                        {...bind("value")}
                        required
                    />
                </Field>
                <Field>
                    <FieldLabel htmlFor="payment-maturity">Data de vencimento</FieldLabel>
                    <Input type="date" {...bind("maturity")} required />
                </Field>
                <Field>
                    <FieldLabel htmlFor="payment-recurrency">Recorrência</FieldLabel>
                    <Select items={recurrencies} {...bindSelect("recurrency")}>
                        <SelectTrigger id="payment-recurrency" className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Recorrências</SelectLabel>
                                {recurrencies.map((item) => (
                                    <SelectItem key={item.value} value={item.value}>
                                        {item.label}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </Field>
                <Field>
                    <FieldLabel htmlFor="payment-obs">Observações</FieldLabel>
                    <Textarea placeholder="Digite as observações" {...bind("obs")} />
                </Field>
                <Field orientation="horizontal" className="col-span-2">
                    <Checkbox
                        id="payment-paid"
                        checked={values.paid}
                        onCheckedChange={(checked: boolean | "indeterminate") => setValues(v => ({ ...v, paid: checked === true }))}
                    />
                    <FieldLabel htmlFor="payment-paid">Pagamento realizado</FieldLabel>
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

export const Payments = () => {
    const [pagination, setPagination] = useState<{ pageIndex: number, pageSize: number, query: string }>({
        pageIndex: 1,
        pageSize: 10,
        query: "",
    })
    const [formDialog, setFormDialog] = useState<FormDialogState>({
        open: false,
        mode: "create",
        payment: null,
        session: 0,
    })
    const [deleteDialog, setDeleteDialog] = useState<DeleteDialogState>({
        open: false,
        payment: null,
    })
    const [deleting, setDeleting] = useState(false)
    const [saving, setSaving] = useState(false)
    const [searchParams, setSearchParams] = useSearchParams()
    const paymentIdFromUrl = parseId(searchParams.get("id"))

    const payments = usePayments(pagination)
    const rows: IPayment[] = payments.data?.data ?? []
    const totalPages: number = payments.data?.meta.totalPages ?? 1
    const isPreviousDisabled = pagination.pageIndex <= 1 || payments.isLoading
    const isNextDisabled = pagination.pageIndex >= totalPages || payments.isLoading

    const openForm = (mode: FormMode, payment: IPayment | null = null) =>
        setFormDialog(d => ({ open: true, mode, payment, session: d.session + 1 }))

    const clearPaymentIdFromUrl = () => {
        if (!searchParams.has("id")) return
        setSearchParams(params => {
            params.delete("id")
            return params
        }, { replace: true })
    }

    const closeForm = () => {
        setFormDialog(d => ({ ...d, open: false }))
        clearPaymentIdFromUrl()
    }

    const onPaymentFromUrlLoaded = useEffectEvent((payment: IPayment) => openForm("edit", payment))

    const onPaymentFromUrlFailed = useEffectEvent((err: unknown) => {
        toast.add({
            title: "Pagamento não encontrado",
            description: getErrorMessage(err),
            type: "error"
        })
        clearPaymentIdFromUrl()
    })

    useEffect(() => {
        if (paymentIdFromUrl === null) return
        let ignore = false
        queryClient
            .fetchQuery({
                queryKey: ["payments", "detail", paymentIdFromUrl],
                queryFn: () => fetchPayment(paymentIdFromUrl),
            })
            .then(payment => { if (!ignore) onPaymentFromUrlLoaded(payment) })
            .catch(err => { if (!ignore) onPaymentFromUrlFailed(err) })
        return () => { ignore = true }
    }, [paymentIdFromUrl])

    const openDelete = (payment: IPayment) => setDeleteDialog({ open: true, payment })

    const closeDelete = () => setDeleteDialog(d => ({ ...d, open: false }))

    const handleUpsert = async (payment: UpsertPayment) => {
        const isUpdate = payment.id !== undefined
        setSaving(true)
        try {
            await api.put("/payments", payment)
            toast.add({
                title: isUpdate ? "Pagamento atualizado" : "Pagamento criado",
                description: `O pagamento "${payment.description}" foi salvo com sucesso`,
                type: "success"
            })
            closeForm()
            queryClient.invalidateQueries({ queryKey: ["payments"] })
        } catch (err) {
            toast.add({
                title: isUpdate ? "Falha ao atualizar pagamento" : "Falha ao criar pagamento",
                description: getErrorMessage(err),
                type: "error"
            })
        } finally {
            setSaving(false)
        }
    }

    const handleFormSubmit = (values: PaymentInput) => {
        const id = formDialog.mode === "edit" ? formDialog.payment?.id : undefined
        handleUpsert(id !== undefined ? { ...values, id } : values)
    }

    const handleDelete = async () => {
        const payment = deleteDialog.payment
        if (!payment) return
        setDeleting(true)
        try {
            await api.delete(`/payments/${payment.id}`)
            toast.add({
                title: "Pagamento excluído",
                description: `O pagamento "${payment.description}" foi excluído`,
                type: "success"
            })
            closeDelete()
            if (rows.length === 1 && pagination.pageIndex > 1) {
                setPagination(p => ({ ...p, pageIndex: p.pageIndex - 1 }))
            }
            queryClient.invalidateQueries({ queryKey: ["payments"] })
        } catch (err) {
            toast.add({
                title: "Erro ao excluir pagamento",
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
                    Novo pagamento
                </Button>
                <SearchInput
                    label="Buscar pagamentos"
                    placeholder="Buscar por descrição ou ID..."
                    searching={payments.isPlaceholderData}
                    onSearch={query => setPagination(p => ({ ...p, pageIndex: 1, query }))}
                />
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Descrição</TableHead>
                        <TableHead>Categoria</TableHead>
                        <TableHead>Preço</TableHead>
                        <TableHead>Vencimento</TableHead>
                        <TableHead>Recorrência</TableHead>
                        <TableHead className="text-right"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {payments.isLoading ? (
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
                                Nenhum pagamento encontrado
                            </TableCell>
                        </TableRow>
                    ) : (
                        rows.map(p => (
                            <TableRow key={p.id}>
                                <TableCell className="truncate max-w-xs font-medium">{p.description}</TableCell>
                                <TableCell>{labelOf(categories, p.category)}</TableCell>
                                <TableCell className="font-mono font-semibold">{formatMoney(p.value)}</TableCell>
                                <TableCell>{p.maturity ? formatDate(p.maturity) : '-'}</TableCell>
                                <TableCell>{labelOf(recurrencies, p.recurrence)}</TableCell>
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
                        ))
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
                <DialogContent className="sm:max-w-xl">
                    <PaymentForm
                        key={formDialog.session}
                        mode={formDialog.mode}
                        payment={formDialog.payment}
                        saving={saving}
                        onSubmit={handleFormSubmit}
                    />
                </DialogContent>
            </Dialog>

            <AlertDialog open={deleteDialog.open} onOpenChange={(open: boolean) => setDeleteDialog(d => ({ ...d, open }))}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Excluir pagamento?</AlertDialogTitle>
                        <AlertDialogDescription>
                            O pagamento <strong>{deleteDialog.payment?.description}</strong> será excluído permanentemente. Essa ação não pode ser desfeita.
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