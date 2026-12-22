"use client"

import { useMemo } from "react"
import { useSearchParams } from "next/navigation"
import { RotateCcw } from "lucide-react"
import { useTranslations } from "next-intl"
import { useQueryNavigation } from "@/components/providers/query-navigation-provider"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { parseAsString, useQueryStates } from "nuqs"
import { PAGE_PARAM } from "./page-param"

export interface ResetFiltersProps {
  keys: string[]
  /** The page param to clear with the filters, so results start from page 1. */
  pageKey?: string
  label?: string
  className?: string
}

export function ResetFilters({
  keys,
  pageKey = PAGE_PARAM,
  label,
  className,
}: ResetFiltersProps) {
  const t = useTranslations("Filters")
  const { startTransition } = useQueryNavigation()
  const searchParams = useSearchParams()
  // Always clear the page too, so a reset list starts again from page 1. The joined string
  // keeps the parsers stable when the caller passes a new `keys` array on every render.
  const keysKey = [...keys, pageKey].join("\0")
  const keyMap = useMemo(
    () => Object.fromEntries(keysKey.split("\0").map((key) => [key, parseAsString])),
    [keysKey],
  )
  const [, setStates] = useQueryStates(keyMap)

  const hasActiveFilters = keys.some((key) => searchParams.has(key))

  const reset = () => {
    setStates(Object.fromEntries(Object.keys(keyMap).map((key) => [key, null])), {
      startTransition,
    })
  }

  return (
    <Button
      type="button"
      variant="outline"
      className={ cn(className) }
      disabled={ !hasActiveFilters }
      onClick={ reset }
    >
      <RotateCcw />
      { label ?? t("resetLabel") }
    </Button>
  )
}
