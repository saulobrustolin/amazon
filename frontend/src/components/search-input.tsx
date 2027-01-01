import { useEffect, useEffectEvent, useState } from "react"
import { RiSearchLine } from "@remixicon/react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { useDebouncedValue } from "@/lib/utils"

type SearchInputProps = {
  label: string
  placeholder: string
  searching: boolean
  onSearch: (query: string) => void
}

export function SearchInput({
  label,
  placeholder,
  searching,
  onSearch,
}: SearchInputProps) {
  const [value, setValue] = useState("")
  const query = useDebouncedValue(value.trim(), 400)
  const notifySearch = useEffectEvent(onSearch)

  useEffect(() => {
    notifySearch(query)
  }, [query])

  return (
    <InputGroup className="h-7 w-full sm:w-72">
      <InputGroupAddon>
        <RiSearchLine />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      {searching && (
        <InputGroupAddon align="inline-end">
          <Spinner />
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}
