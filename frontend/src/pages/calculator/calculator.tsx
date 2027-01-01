import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { ProductForm } from "@/features/products/components/product.form"
import type { IProduct } from "@/features/products/types/product.type"
import { cn, formatMoney } from "@/lib/utils"
import { RiAddLine } from "@remixicon/react"
import { useState } from "react"

type FieldKey = "cost" | "price" | "comission" | "expectedMargin"

type CalculatorValues = Record<FieldKey, string>

const fields: { key: FieldKey, label: string, unit: "R$" | "%" }[] = [
    { key: "cost", label: "Custo", unit: "R$" },
    { key: "price", label: "Preço", unit: "R$" },
    { key: "comission", label: "Comissão", unit: "%" },
    { key: "expectedMargin", label: "Margem esperada", unit: "%" },
]

const formatPercent = (value: number) => `${value.toFixed(2).replace(".", ",")}%`

const calculate = (values: CalculatorValues) => {
    const cost = Number(values.cost)
    const price = Number(values.price)
    if (values.cost === "" || price <= 0) return null

    const comission = price * (Number(values.comission) / 100)
    const profit = price - cost - comission
    const margin = Math.round((profit / price) * 10000) / 100
    return { comission, profit, margin }
}

const toProduct = ({ cost, price, comission }: CalculatorValues): Partial<IProduct> => ({
    cost: cost === "" ? undefined : Number(cost),
    price: price === "" ? undefined : Number(price),
    comission: comission === "" ? undefined : Number(comission),
})

export const Calculator = () => {
    const [values, setValues] = useState<CalculatorValues>({
        cost: "",
        price: "",
        comission: "",
        expectedMargin: "25",
    })
    const [formOpen, setFormOpen] = useState(false)

    const result = calculate(values)
    const expectedMargin = Number(values.expectedMargin)
    const reached = result !== null && result.margin >= expectedMargin

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
                <Button size="sm" onClick={() => setFormOpen(true)}>
                    <RiAddLine />
                    Adicionar em produtos
                </Button>
            </div>
            <div className="grid items-start gap-4 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Calculadora de margem</CardTitle>
                        <CardDescription>O resultado muda conforme você preenche.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-3 sm:grid-cols-2">
                        {fields.map(({ key, label, unit }) => (
                            <Field key={key}>
                                <FieldLabel htmlFor={`calculator-${key}`}>{label}</FieldLabel>
                                <InputGroup>
                                    <InputGroupAddon align={unit === "R$" ? "inline-start" : "inline-end"}>{unit}</InputGroupAddon>
                                    <InputGroupInput
                                        id={`calculator-${key}`}
                                        type="number"
                                        inputMode="decimal"
                                        step="0.01"
                                        min="0"
                                        placeholder="0,00"
                                        value={values[key]}
                                        onChange={e => setValues(v => ({ ...v, [key]: e.target.value }))}
                                    />
                                </InputGroup>
                            </Field>
                        ))}
                    </CardContent>
                </Card>
                <Card aria-live="polite">
                    <CardHeader>
                        <CardDescription>Margem líquida</CardDescription>
                        <CardTitle className={cn("text-3xl font-semibold tabular-nums", result && (reached ? "text-green-400" : "text-destructive"))}>
                            {result ? formatPercent(result.margin) : "-"}
                        </CardTitle>
                        {result ? (
                            <Badge variant={reached ? "success" : "destructive"}>
                                {reached ? "Atinge" : "Abaixo de"} {formatPercent(expectedMargin)}
                            </Badge>
                        ) : (
                            <CardDescription>Informe o custo e o preço para ver a margem.</CardDescription>
                        )}
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-3">
                        <div>
                            <p className="text-muted-foreground">Comissão</p>
                            <p className="text-base font-semibold tabular-nums">{result ? formatMoney(result.comission) : "-"}</p>
                        </div>
                        <div>
                            <p className="text-muted-foreground">Lucro</p>
                            <p className="text-base font-semibold tabular-nums">{result ? formatMoney(result.profit) : "-"}</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
                    <ProductForm mode="create" product={toProduct(values)} onSaved={() => setFormOpen(false)} />
                </DialogContent>
            </Dialog>
        </div>
    )
}
