"use client"

import { useTranslations } from "next-intl"

import { useQueryNavigation } from "@/components/providers/query-navigation-provider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { DEFAULT_LIMIT } from "@/config/constants"
import { parseAsInteger, useQueryState } from "nuqs"
import { PAGE_PARAM, filterUpdateOptions, useResetPage } from "./page-param"

const DEFAULT_LIMIT_OPTIONS = [10, 20, 30, 40, 50]

export interface LimitFilterProps {
  paramKey?: string
  options?: number[]
  defaultLimit?: number
  /** The page param to clear on change, so results start from page 1. */
  pageKey?: string
  placeholder?: string
  className?: string
}

export function LimitFilter({
  paramKey = "limit",
  options = DEFAULT_LIMIT_OPTIONS,
  defaultLimit = DEFAULT_LIMIT,
  pageKey = PAGE_PARAM,
  placeholder,
  className,
}: LimitFilterProps) {
  const t = useTranslations("Filters")
  const { startTransition } = useQueryNavigation()
  const resetPage = useResetPage(pageKey)
  const [limit, setLimit] = useQueryState(
    paramKey,
    parseAsInteger.withDefault(defaultLimit).withOptions({ clearOnDefault: true }),
  )

  return (
    <Select
      value={ String(limit) }
      onValueChange={ (next) => {
        const updateOptions = filterUpdateOptions(startTransition)
        setLimit(Number(next), updateOptions)
        resetPage(updateOptions)
      } }
    >
      <SelectTrigger className={ cn("w-full min-w-40", className) }>
        <SelectValue placeholder={ placeholder ?? t("limitPlaceholder") } />
      </SelectTrigger>
      <SelectContent>
        { options.map((option) => (
          <SelectItem key={ option } value={ String(option) }>
            { option }
          </SelectItem>
        )) }
      </SelectContent>
    </Select>
  )
}
