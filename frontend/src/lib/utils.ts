import React from "react"

export { cn } from "cn"

export function formatDate(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit"
  })
}

export function formatMoney(v: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(v);
}

export function useDebouncedValue<T>(value: T, delay: number) {
  const [debounced, setDebounced] = React.useState(value)

  React.useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}

export function diffInDays(date1: Date, date2: Date): number {
  const diff = Math.abs(date2.getTime() - date1.getTime());

  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export interface IInput {
  label: string
  value: string
}
