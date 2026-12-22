"use client"

import { useEffect, useState } from "react"
import { Search } from "lucide-react"
import { useTranslations } from "next-intl"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { useQueryNavigation } from "@/components/providers/query-navigation-provider"
import { cn } from "@/lib/utils"
import { SEARCH_FILTER_URL_UPDATE_DELAY_MS } from "@/config/constants"
import { parseAsString, useQueryState } from "nuqs"
import { PAGE_PARAM, filterUpdateOptions, useResetPage } from "./page-param"

export interface SearchFilterProps {
  paramKey?: string
  /** The page param to clear on change, so results start from page 1. */
  pageKey?: string
  placeholder?: string
  className?: string
}

export function SearchFilter({
  paramKey = "search",
  pageKey = PAGE_PARAM,
  placeholder,
  className,
}: SearchFilterProps) {
  const t = useTranslations("Filters")
  const { startTransition } = useQueryNavigation()
  const resetPage = useResetPage(pageKey)
  const [value, setValue] = useQueryState(
    paramKey,
    parseAsString.withDefault("").withOptions({ clearOnDefault: true }),
  )

  // The field follows every keystroke; the URL waits until typing pauses. Debouncing here
  // rather than in nuqs lets the search and the page reset go out as one URL update.
  const [input, setInput] = useState(value)
  /** Text waiting to be written to the URL, or `null` when nothing is waiting. */
  const [pending, setPending] = useState<string | null>(null)

  // When something else changes the URL (Reset, back and forward), show it and drop any wait.
  const [syncedValue, setSyncedValue] = useState(value)
  if (value !== syncedValue) {
    setSyncedValue(value)
    setInput(value)
    setPending(null)
  }

  useEffect(() => {
    if (pending === null) return

    const timer = window.setTimeout(() => {
      setPending(null)
      // Typed back to what the URL already has: nothing to write, and the page stays.
      if (pending === value) return

      const updateOptions = filterUpdateOptions(startTransition)
      setValue(pending === "" ? null : pending, updateOptions)
      resetPage(updateOptions)
    }, SEARCH_FILTER_URL_UPDATE_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [pending, value, resetPage, setValue, startTransition])

  return (
    <InputGroup className={ cn("min-w-40", className) }>
      <InputGroupAddon className="ms-2">
        <Search />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        placeholder={ placeholder ?? t("searchPlaceholder") }
        value={ input }
        onChange={ (event) => {
          setInput(event.target.value)
          setPending(event.target.value)
        } }
      />
    </InputGroup>
  )
}
