"use client"

import { motion } from "framer-motion"
import { useTranslations } from "next-intl"
import { useQueryNavigation } from "@/components/providers/query-navigation-provider"
import { parseAsString, useQueryState } from "nuqs"
import { cn } from "@/lib/utils"
import { PAGE_PARAM, filterUpdateOptions, useResetPage } from "./page-param"
const ALL_VALUE = "__all__"

export type TabsFilterOption = {
  label: string
  value: string
}

export interface TabsFilterProps {
  paramKey: string
  options: TabsFilterOption[]
  allOpt?: boolean
  /** The page param to clear on change, so results start from page 1. */
  pageKey?: string
  className?: string
}

export function TabsFilter({
  paramKey,
  options,
  allOpt = true,
  pageKey = PAGE_PARAM,
  className,
}: TabsFilterProps) {
  const t = useTranslations("Common")
  const { startTransition } = useQueryNavigation()
  const resetPage = useResetPage(pageKey)
  const [value, setValue] = useQueryState(
    paramKey,
    parseAsString.withDefault("").withOptions({ clearOnDefault: true }),
  )

  const tabOptions = allOpt
    ? [{ label: t("all"), value: ALL_VALUE }, ...options]
    : options

  const activeValue = value || (allOpt ? ALL_VALUE : "")

  const handleSelect = (next: string) => {
    const updateOptions = filterUpdateOptions(startTransition)
    setValue(next === ALL_VALUE ? null : next, updateOptions)
    resetPage(updateOptions)
  }

  return (
    <div
      role="tablist"
      className={ cn(
        "inline-flex gap-0.5 rounded-[calc(var(--radius)+3px)] bg-muted p-[3px]",
        className,
      ) }
    >
      { tabOptions.map((option) => {
        const isActive = activeValue === option.value

        return (
          <button
            key={ option.value }
            type="button"
            role="tab"
            aria-selected={ isActive }
            onClick={ () => handleSelect(option.value) }
            className={ cn(
              "relative z-10 h-[calc(var(--control-h)-6px)] rounded-lg px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40",
              isActive
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            ) }
          >
            { isActive ? (
              <motion.span
                layoutId={ `tabs-filter-indicator-${paramKey}` }
                className="absolute inset-0 rounded-lg bg-card shadow-card"
                transition={ {
                  type: "spring",
                  stiffness: 500,
                  damping: 35,
                } }
              />
            ) : null }
            <motion.span
              className="relative z-10"
              animate={ {
                scale: isActive ? 1 : 0.97,
                opacity: isActive ? 1 : 0.75,
              } }
              transition={ { duration: 0.15 } }
            >
              { option.label }
            </motion.span>
          </button>
        )
      }) }
    </div>
  )
}
