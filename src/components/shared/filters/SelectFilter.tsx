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
import { parseAsString, useQueryState } from "nuqs"
import { PAGE_PARAM, filterUpdateOptions, useResetPage } from "./page-param"
const ALL_VALUE = "__all__"

export type SelectFilterOption = {
  label: string
  value: string
}

export interface SelectFilterProps {
  paramKey: string
  options: SelectFilterOption[]
  allOpt?: boolean
  /** The page param to clear on change, so results start from page 1. */
  pageKey?: string
  placeholder?: string
  className?: string
}

export function SelectFilter({
  paramKey,
  options,
  allOpt = true,
  pageKey = PAGE_PARAM,
  placeholder,
  className,
}: SelectFilterProps) {
  const t = useTranslations("Filters")
  const tCommon = useTranslations("Common")
  const { startTransition } = useQueryNavigation()
  const resetPage = useResetPage(pageKey)
  const [value, setValue] = useQueryState(
    paramKey,
    parseAsString.withDefault("").withOptions({ clearOnDefault: true }),
  )

  const selectValue = value || undefined

  return (
    <Select
      key={ `${paramKey}:${value || "__empty__"}` }
      value={ selectValue }
      onValueChange={ (next) => {
        const updateOptions = filterUpdateOptions(startTransition)
        setValue(next === ALL_VALUE ? null : next, updateOptions)
        resetPage(updateOptions)
      } }
    >
      <SelectTrigger className={ cn("w-full min-w-40", className) }>
        <SelectValue placeholder={ placeholder ?? t("selectPlaceholder") } />
      </SelectTrigger>
      <SelectContent>
        { allOpt ? (
          <SelectItem value={ ALL_VALUE }>{ tCommon("all") }</SelectItem>
        ) : null }
        { options.map((option) => (
          <SelectItem key={ option.value } value={ option.value }>
            { option.label }
          </SelectItem>
        )) }
      </SelectContent>
    </Select>
  )
}
