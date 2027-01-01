import { RiExternalLinkLine } from "@remixicon/react"

type SupplierLinkProps = {
  address: string
  label?: string
}

const parseAddress = (address: string) => {
  try {
    const url = new URL(
      /^https?:\/\//i.test(address) ? address : `https://${address}`
    )
    return url.hostname.includes(".") ? url : null
  } catch {
    return null
  }
}

export function SupplierLink({ address, label }: SupplierLinkProps) {
  const url = parseAddress(address)
  if (!url) return label ?? "-"

  return (
    <a
      href={url.href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
    >
      {label ?? url.hostname.replace(/^www\./, "")}
      <RiExternalLinkLine className="size-3.5" />
    </a>
  )
}
