import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { suppliers } from "@/features/products/constants/suppliers"
import type { IProduct } from "@/features/products/types/product.type"
import { api } from "@/lib/api"
import { queryClient } from "@/lib/query-client"
import { useState, type ChangeEvent, type SubmitEvent } from "react"

type ProductInput = Omit<IProduct, "id" | "createdAt">

export type FormMode = "create" | "edit" | "duplicate"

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

const DEFAULT_SUPPLIER = "shopee"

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

const toFormValues = (p: Partial<IProduct> | null): ProductFormValues => ({
    asin: p?.asin ?? "",
    name: p?.name ?? "",
    urlSupplier: p?.urlSupplier ?? "",
    supplier: p?.supplier ?? DEFAULT_SUPPLIER,
    cost: String(p?.cost ?? ""),
    price: String(p?.price ?? ""),
    comission: String(p?.comission ?? ""),
    isActive: p?.isActive ?? true,
    variations: p?.variations ?? "",
    unit: String(p?.unit ?? 1),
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

type ProductFormProps = {
    mode: FormMode
    product: Partial<IProduct> | null
    onSaved: () => void
}

export const ProductForm = ({ mode, product, onSaved }: ProductFormProps) => {
    const [values, setValues] = useState<ProductFormValues>(() => toFormValues(product))
    const [saving, setSaving] = useState(false)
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

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        const isUpdate = mode === "edit"
        const input = toProductInput(values)
        setSaving(true)
        try {
            await api.put("/products", isUpdate ? { ...input, id: product?.id } : input)
            toast.add({
                title: isUpdate ? "Produto atualizado" : "Produto criado",
                description: `O produto "${input.asin}" foi salvo com sucesso`,
                type: "success"
            })
            queryClient.invalidateQueries({ queryKey: ["products"] })
            onSaved()
        } catch (err) {
            toast.add({
                title: isUpdate ? "Falha ao atualizar produto" : "Falha ao criar produto",
                description: err instanceof Error ? err.message : "Erro inesperado",
                type: "error"
            })
        } finally {
            setSaving(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <DialogHeader>
                <DialogTitle>{copy.title}</DialogTitle>
                <DialogDescription>{copy.description}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-3 sm:grid-cols-2">
                <Field>
                    <FieldLabel htmlFor="product-asin">ASIN</FieldLabel>
                    <Input placeholder="Digite o ASIN" {...bind("asin")} maxLength={10} required />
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
                        min="0.01"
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
                        min="0.01"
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
                        min="0.01"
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
                <Field className="sm:col-span-2">
                    <FieldLabel htmlFor="product-variations">Variantes</FieldLabel>
                    <Textarea placeholder="Digite as variantes" {...bind("variations")} />
                </Field>
                <Field orientation="horizontal" className="sm:col-span-2">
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
