import * as React from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import { restrictToVerticalAxis } from "@dnd-kit/modifiers"
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createSortedRowModel,
  FlexRender,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type Row,
  type SortingState,
} from "@tanstack/react-table"
import { z } from "zod"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  RiArrowDownSLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiCheckboxCircleFill,
  RiDraggable,
  RiLayoutColumnLine,
  RiLoader4Line,
  RiMore2Line,
  RiSkipLeftLine,
  RiSkipRightLine,
  RiAddLine,
} from "@remixicon/react"
import type { Order } from "@/features/orders/entities/order.entity"

type OrderDialogMode = "edit" | "clone" | "create"

type OrderDialogState = { mode: OrderDialogMode; order: Order | null }

type OrderRowActions = {
  onEdit: (order: Order) => void
  onClone: (order: Order) => void
  onDelete: (order: Order) => void
}

const NEW_ORDER_DEFAULTS: Omit<NewOrder, EditableField> = {
  status: "PENDING",
}

const DIALOG_TEXT: Record<
  OrderDialogMode,
  { title: string; description: string; submit: string }
> = {
  create: {
    title: "Novo pedido",
    description: "Preencha os dados para cadastrar um novo pedido.",
    submit: "Criar pedido",
  },
  edit: {
    title: "Editar pedido",
    description: "Altere os dados do pedido e salve as alterações.",
    submit: "Salvar alterações",
  },
  clone: {
    title: "Duplicar pedido",
    description:
      "Um novo pedido será criado com os dados abaixo. Ajuste o que precisar antes de salvar.",
    submit: "Criar cópia",
  },
}

const EDITABLE_FIELDS = [
  "name",
  "submissionDate",
  "code",
  "client",
  "urlOrder",
  "updatedCode",
  "supplier",
  "cost",
  "price",
  "comission",
] as const

type EditableField = (typeof EDITABLE_FIELDS)[number]

type OrderFormValues = {
  name: string
  submissionDate: string
  deliveredOn: string
  code: string
  client: string
  urlOrder: string
  updatedCode: boolean
  supplier: string
  cost: string
  price: string
  comission: string
}

type OrderFormPayload = Pick<Order, EditableField>

export type NewOrder = Omit<Order, "id" | "createdAt" | "updatedAt" | "deliveredOn">

type FieldErrors = Partial<Record<keyof OrderFormValues, string>>

function toDateInputValue(value: string | null): string {
  return value ? value.slice(0, 10) : ""
}

function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",")
}

function inputToCents(value: string): number | null {
  const raw = value.trim().replace(/\s/g, "")
  if (!raw) return null
  const normalized = raw.includes(",")
    ? raw.replace(/\./g, "").replace(",", ".")
    : raw
  const parsed = Number(normalized)
  if (!Number.isFinite(parsed) || parsed < 0) return null
  return Math.round(parsed * 100)
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}

function todayInputValue(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

function toFormValues(order: Order | null, mode: OrderDialogMode): OrderFormValues {
  if (!order) {
    return {
      name: "",
      submissionDate: todayInputValue(),
      deliveredOn: "",
      code: "",
      client: "",
      urlOrder: "",
      updatedCode: false,
      supplier: "",
      cost: "",
      price: "",
      comission: "",
    }
  }

  return {
    name: mode === "clone" ? `${order.name} (cópia)` : order.name,
    submissionDate: toDateInputValue(order.submissionDate),
    deliveredOn: toDateInputValue(order.deliveredOn),
    code: order.code,
    client: order.client,
    urlOrder: order.urlOrder,
    updatedCode: order.updatedCode,
    supplier: order.supplier,
    cost: centsToInput(order.cost),
    price: centsToInput(order.price),
    comission: centsToInput(order.comission),
  }
}

/* -------------------------------------------------------------------------- */
/*                             Validação (zod)                                */
/* -------------------------------------------------------------------------- */

/** Campo monetário: texto do input -> centavos. */
function moneyField(message: string) {
  return z.string().transform((value, ctx) => {
    const cents = inputToCents(value)
    if (cents === null) {
      ctx.addIssue({ code: "custom", message })
      return z.NEVER
    }
    return cents
  })
}

const orderFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do pedido."),
  submissionDate: z.string().min(1, "Informe a data de envio."),
  code: z.string().trim(),
  client: z.string().trim().min(1, "Informe o cliente."),
  urlOrder: z
    .string()
    .trim()
    .min(1, "Informe a URL da ordem")
    .refine(
      (value) => value === "" || isValidUrl(value),
      "Informe uma URL válida (começando com http:// ou https://)."
    ),
  updatedCode: z.boolean(),
  supplier: z
    .string()
    .trim()
    .min(1, "Informe a URL do fornecedor")
    .refine(
      (value) => value === "" || isValidUrl(value),
      "Informe uma URL válida (começando com http:// ou https://)."
    ),
  cost: moneyField("Informe um custo válido (ex.: 120,50)."),
  price: moneyField("Informe um preço final válido (ex.: 199,90)."),
  comission: moneyField("Informe uma comissão válida (ex.: 15,00)."),
})

function parseFormValues(
  values: OrderFormValues
): { ok: true; payload: OrderFormPayload } | { ok: false; errors: FieldErrors } {
  const result = orderFormSchema.safeParse(values)
  if (result.success) {
    const payload: OrderFormPayload = result.data
    return { ok: true, payload }
  }

  const errors: FieldErrors = {}
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof OrderFormValues | undefined
    if (key && !errors[key]) errors[key] = issue.message
  }
  return { ok: false, errors }
}

const features = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
})

const columnHelper = createColumnHelper<typeof features, Order>()

function DragHandle({ id }: { id: number }) {
  const { attributes, listeners } = useSortable({ id })
  return (
    <Button
      {...attributes}
      {...listeners}
      variant="ghost"
      size="icon"
      className="size-7 text-muted-foreground hover:bg-transparent"
    >
      <RiDraggable className="size-3 text-muted-foreground" />
      <span className="sr-only">Arraste para reordenar</span>
    </Button>
  )
}

function RowActionsMenu({
  order,
  actions,
}: {
  order: Order
  actions: OrderRowActions
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="flex size-8 text-muted-foreground data-open:bg-muted"
            size="icon"
          />
        }
      >
        <RiMore2Line />
        <span className="sr-only">Abrir menu</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-32">
        <DropdownMenuItem onClick={() => actions.onEdit(order)}>
          Editar
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => actions.onClone(order)}>
          Fazer uma cópia
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => actions.onDelete(order)}
        >
          Deletar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * As colunas são criadas por uma factory para que a coluna de ações receba os
 * callbacks do DataTable. Os dialogs ficam fora do DropdownMenu (estado
 * elevado), assim não são desmontados quando o menu fecha.
 */
function createColumns(actions: OrderRowActions) {
  return columnHelper.columns([
    columnHelper.display({
      id: "drag",
      header: () => null,
      cell: ({ row }) => <DragHandle id={row.original.id} />,
    }),
    columnHelper.accessor("name", {
      header: "Nome",
      cell: ({ row }) => (
        <p className="max-w-50 truncate">{row.original.name}</p>
      ),
      enableHiding: false,
    }),
    columnHelper.accessor("submissionDate", {
      header: "Data de envio",
      cell: ({ row }) => (
        <p>
          {new Date(row.original.submissionDate).toLocaleDateString("pt-BR")}
        </p>
      ),
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: ({ row }) => (
        <Badge variant="outline" className="px-1.5 text-muted-foreground">
          {row.original.deliveredOn ? (
            <>
              <RiCheckboxCircleFill className="fill-green-500 dark:fill-green-400" />
              Finalizado
            </>
          ) : (
            <>
              <RiLoader4Line />
              Em processo
            </>
          )}
        </Badge>
      ),
    }),
    columnHelper.accessor("cost", {
      header: () => <div className="w-full">Custo</div>,
      cell: ({ row }) => <p>R$ {centsToInput(row.original.cost)}</p>,
    }),
    columnHelper.accessor("price", {
      header: () => <div className="w-full">Preço final</div>,
      cell: ({ row }) => <p>R$ {centsToInput(row.original.price)}</p>,
    }),
    columnHelper.accessor("deliveredOn", {
      header: "Enviado em",
      cell: ({ row }) => (
        <p>
          {row.original.deliveredOn
            ? `${Math.floor(
              (new Date().getTime() -
                new Date(row.original.deliveredOn).getTime()) /
              (1000 * 60 * 60 * 24)
            )} dias atrás`
            : "-"}
        </p>
      ),
    }),
    columnHelper.display({
      id: "actions",
      cell: ({ row }) => (
        <RowActionsMenu order={row.original} actions={actions} />
      ),
    }),
  ])
}

function DraggableRow({ row }: { row: Row<typeof features, Order> }) {
  const { transform, transition, setNodeRef, isDragging } = useSortable({
    id: row.original.id,
  })
  return (
    <TableRow
      data-dragging={isDragging}
      ref={setNodeRef}
      className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80"
      style={{
        transform: CSS.Transform.toString(transform),
        transition: transition,
      }}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id}>
          <FlexRender cell={cell} />
        </TableCell>
      ))}
    </TableRow>
  )
}

function TextField({
  label,
  error,
  hint,
  className,
  ...inputProps
}: {
  label: string
  error?: string
  hint?: string
  className?: string
} & Omit<React.ComponentProps<typeof Input>, "className">) {
  const id = React.useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") ||
    undefined

  return (
    <div className={`grid gap-2 ${className ?? ""}`}>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...inputProps}
      />
      {hint && !error && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

function FormSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="grid gap-4">
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      {children}
    </section>
  )
}

function OrderForm({
  mode,
  order,
  isPending,
  onSubmit,
}: {
  mode: OrderDialogMode
  order: Order | null
  isPending: boolean
  onSubmit: (payload: OrderFormPayload) => Promise<void>
}) {
  const [values, setValues] = React.useState<OrderFormValues>(() =>
    toFormValues(order, mode)
  )
  const [errors, setErrors] = React.useState<FieldErrors>({})
  const [submitError, setSubmitError] = React.useState<string | null>(null)

  function updateField<K extends keyof OrderFormValues>(
    key: K,
    value: OrderFormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev))
  }

  function textProps(key: Exclude<keyof OrderFormValues, "updatedCode">) {
    return {
      value: values[key],
      error: errors[key],
      onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
        updateField(key, event.target.value),
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = parseFormValues(values)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    setSubmitError(null)
    try {
      await onSubmit(result.payload)
    } catch (err) {
      setSubmitError(getErrorMessage(err, "Não foi possível salvar o pedido."))
    }
  }

  const text = DIALOG_TEXT[mode]

  return (
    <form onSubmit={handleSubmit} className="grid gap-6" noValidate>
      <DialogHeader>
        <DialogTitle>{text.title}</DialogTitle>
        <DialogDescription>{text.description}</DialogDescription>
      </DialogHeader>

      <fieldset
        disabled={isPending}
        className="-mx-1 grid max-h-[60vh] gap-6 overflow-y-auto px-1 pb-1"
      >
        <FormSection title="Pedido">
          <TextField label="Nome" placeholder="Digite o nome do produto" autoComplete="off" {...textProps("name")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Código" placeholder="Digite o código" autoComplete="off" {...textProps("code")} />
          </div>
          <TextField
            label="URL do pedido"
            type="url"
            inputMode="url"
            placeholder="Digite a URL do pedido"
            autoComplete="off"
            {...textProps("urlOrder")}
          />
          <Label className="flex w-fit items-center gap-2 font-normal">
            <Checkbox
              checked={values.updatedCode}
              onCheckedChange={(checked) =>
                updateField("updatedCode", checked === true)
              }
            />
            Código atualizado
          </Label>
        </FormSection>

        <FormSection title="Cliente e fornecedor">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Cliente" placeholder="Digite o nome do cliente" autoComplete="off" {...textProps("client")} />
            <TextField
              label="Fornecedor"
              autoComplete="off"
              placeholder="Digite o endereço do fornecedor"
              {...textProps("supplier")}
            />
          </div>
        </FormSection>

        <FormSection title="Datas">
          <TextField
            label="Data de envio"
            type="date"
            {...textProps("submissionDate")}
          />
        </FormSection>

        <FormSection title="Valores">
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField
              label="Custo (R$)"
              inputMode="decimal"
              placeholder="Digite o custo"
              {...textProps("cost")}
            />
            <TextField
              label="Preço final (R$)"
              inputMode="decimal"
              placeholder="Digite o preço final"
              {...textProps("price")}
            />
            <TextField
              label="Comissão"
              inputMode="numeric"
              placeholder="Digite a comissão"
              {...textProps("comission")}
            />
          </div>
        </FormSection>

        {submitError && (
          <p role="alert" className="text-sm text-destructive">
            {submitError}
          </p>
        )}
      </fieldset>

      <DialogFooter>
        <DialogClose
          disabled={isPending}
          render={<Button type="button" variant="outline" />}
        >
          Cancelar
        </DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending && (
            <RiLoader4Line className="animate-spin" data-icon="inline-start" />
          )}
          {isPending ? "Salvando..." : text.submit}
        </Button>
      </DialogFooter>
    </form>
  )
}

function OrderFormDialog({
  open,
  onOpenChange,
  state,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  state: OrderDialogState | null
  onSubmit: (payload: OrderFormPayload) => Promise<void>
}) {
  const [isPending, setIsPending] = React.useState(false)

  function handleOpenChange(next: boolean) {
    // Não deixa fechar (Esc / clique fora) enquanto a requisição está em andamento.
    if (!next && isPending) return
    onOpenChange(next)
  }

  async function handleSubmit(payload: OrderFormPayload) {
    setIsPending(true)
    try {
      await onSubmit(payload)
      onOpenChange(false)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        {state && (
          <OrderForm
            // Recria o form (e reinicia os valores) a cada pedido/modo diferente.
            key={`${state.mode}-${state.order?.id ?? "new"}`}
            mode={state.mode}
            order={state.order}
            isPending={isPending}
            onSubmit={handleSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

/* -------------------------------------------------------------------------- */
/*                       AlertDialog de confirmação (delete)                  */
/* -------------------------------------------------------------------------- */

function DeleteOrderDialog({
  open,
  onOpenChange,
  order,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  order: Order | null
  onConfirm: (order: Order) => Promise<void>
}) {
  const [isPending, setIsPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (open) setError(null)
  }, [open])

  function handleOpenChange(next: boolean) {
    if (!next && isPending) return
    onOpenChange(next)
  }

  async function handleConfirm() {
    if (!order) return
    setIsPending(true)
    setError(null)
    try {
      await onConfirm(order)
      onOpenChange(false)
    } catch (err) {
      setError(getErrorMessage(err, "Não foi possível deletar o pedido."))
    } finally {
      setIsPending(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Deletar pedido?</AlertDialogTitle>
          <AlertDialogDescription>
            O pedido{" "}
            <span className="font-medium text-foreground">{order?.name}</span>{" "}
            será removido permanentemente. Essa ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={isPending}
          >
            {isPending && (
              <RiLoader4Line className="animate-spin" data-icon="inline-start" />
            )}
            {isPending ? "Deletando..." : "Deletar"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function DataTable({
  data: initialData,
  isLoading,
  pagination,
  setPagination,
  rowCount,
  onUpsert,
  onDelete,
}: {
  data: Order[]
  isLoading: boolean
  pagination: { pageIndex: number; pageSize: number }
  setPagination: React.Dispatch<
    React.SetStateAction<{
      pageIndex: number
      pageSize: number
    }>
  >
  rowCount: number
  onUpsert: (order: Order | NewOrder) => Promise<unknown> | void
  onDelete: (order: Order) => Promise<unknown> | void
}) {
  const [data, setData] = React.useState<Order[]>(() => initialData)
  const [columnVisibility, setColumnVisibility] =
    React.useState<ColumnVisibilityState>({})
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  )
  const [sorting, setSorting] = React.useState<SortingState>([])

  const [formDialog, setFormDialog] = React.useState<OrderDialogState | null>(null)
  const [isFormDialogOpen, setIsFormDialogOpen] = React.useState(false)
  const [orderToDelete, setOrderToDelete] = React.useState<Order | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false)

  function openCreateDialog() {
    setFormDialog({ mode: "create", order: null })
    setIsFormDialogOpen(true)
  }

  const columns = React.useMemo(
    () =>
      createColumns({
        onEdit: (order) => {
          setFormDialog({ mode: "edit", order })
          setIsFormDialogOpen(true)
        },
        onClone: (order) => {
          setFormDialog({ mode: "clone", order })
          setIsFormDialogOpen(true)
        },
        onDelete: (order) => {
          setOrderToDelete(order)
          setIsDeleteDialogOpen(true)
        },
      }),
    []
  )

  const sortableId = React.useId()
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  )

  React.useEffect(() => {
    setData(initialData)
  }, [initialData])

  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => data?.map(({ id }) => id) || [],
    [data]
  )

  const table = useTable({
    features,
    data,
    columns,
    manualPagination: true,
    autoResetPageIndex: false,
    rowCount,
    state: {
      sorting,
      columnVisibility,
      columnFilters,
      pagination,
    },
    getRowId: (row) => row.id.toString(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
  })

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (active && over && active.id !== over.id) {
      setData((data) => {
        const oldIndex = dataIds.indexOf(active.id)
        const newIndex = dataIds.indexOf(over.id)
        return arrayMove(data, oldIndex, newIndex)
      })
    }
  }

  async function handleFormSubmit(payload: OrderFormPayload) {
    if (!formDialog) return
    const { mode, order } = formDialog

    if (mode === "create" || !order) {
      await onUpsert({ ...NEW_ORDER_DEFAULTS, ...payload })
      return
    }

    if (mode === "edit") {
      await onUpsert({ ...order, ...payload })
      return
    }

    const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...original } = order
    await onUpsert({ ...original, ...payload })
  }

  async function handleDeleteConfirm(order: Order) {
    await onDelete(order)
  }

  return (
    <div className="flex w-full flex-col justify-start gap-6">
      <div className="flex items-center justify-end px-4 lg:px-6">
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" />}
            >
              <RiLayoutColumnLine data-icon="inline-start" />
              Colunas
              <RiArrowDownSLine data-icon="inline-end" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-32">
              {table
                .getAllColumns()
                .filter(
                  (column) =>
                    typeof column.accessorFn !== "undefined" &&
                    column.getCanHide()
                )
                .map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" onClick={openCreateDialog}>
            <RiAddLine data-icon="inline-start" />
            Novo pedido
          </Button>
        </div>
      </div>

      <div className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6">
        <div className="overflow-hidden rounded-lg border">
          <DndContext
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={handleDragEnd}
            sensors={sensors}
            id={sortableId}
          >
            <Table aria-disabled={isLoading}>
              <TableHeader className="sticky top-0 z-10 bg-muted">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id} colSpan={header.colSpan}>
                        {header.isPlaceholder ? null : (
                          <FlexRender header={header} />
                        )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody className="**:data-[slot=table-cell]:first:w-8">
                {table.getRowModel().rows?.length ? (
                  <SortableContext
                    items={dataIds}
                    strategy={verticalListSortingStrategy}
                  >
                    {table.getRowModel().rows.map((row) => (
                      <DraggableRow key={row.id} row={row} />
                    ))}
                  </SortableContext>
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center"
                    >
                      Sem resultados.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </DndContext>
        </div>

        <div className="flex items-center justify-between px-4">
          <div className="hidden flex-1 text-sm text-muted-foreground lg:flex">
            {rowCount} pedido(s) no total.
          </div>
          <div className="flex w-full items-center gap-8 lg:w-fit">
            <div className="hidden items-center gap-2 lg:flex">
              <Label htmlFor="rows-per-page" className="text-sm font-medium">
                Linhas por página
              </Label>
              <Select
                value={`${table.state.pagination.pageSize}`}
                onValueChange={(value) => {
                  table.setPageSize(Number(value))
                }}
                items={[10, 20, 30, 40, 50].map((pageSize) => ({
                  label: `${pageSize}`,
                  value: `${pageSize}`,
                }))}
                disabled={isLoading}
              >
                <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                  <SelectValue placeholder={table.state.pagination.pageSize} />
                </SelectTrigger>
                <SelectContent side="top">
                  <SelectGroup>
                    {[10, 20, 30, 40, 50].map((pageSize) => (
                      <SelectItem key={pageSize} value={`${pageSize}`}>
                        {pageSize}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-fit items-center justify-center text-sm font-medium">
              Página {table.state.pagination.pageIndex + 1} de{" "}
              {table.getPageCount()}
            </div>
            <div className="ml-auto flex items-center gap-2 lg:ml-0">
              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage() || isLoading}
              >
                <span className="sr-only">Ir para a primeira página</span>
                <RiSkipLeftLine />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage() || isLoading}
              >
                <span className="sr-only">Ir para a página anterior</span>
                <RiArrowLeftSLine />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage() || isLoading}
              >
                <span className="sr-only">Ir para a próxima página</span>
                <RiArrowRightSLine />
              </Button>
              <Button
                variant="outline"
                className="hidden size-8 lg:flex"
                size="icon"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage() || isLoading}
              >
                <span className="sr-only">Ir para a última página</span>
                <RiSkipRightLine />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <OrderFormDialog
        open={isFormDialogOpen}
        onOpenChange={setIsFormDialogOpen}
        state={formDialog}
        onSubmit={handleFormSubmit}
      />

      <DeleteOrderDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        order={orderToDelete}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}