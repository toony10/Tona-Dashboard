import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/**
 * tailwind-merge only knows Tailwind's own shadow sizes. Registering the theme's
 * `--shadow-*` tokens (globals.css) lets a `shadow-none` or `shadow-md` passed in
 * `className` replace `shadow-lift`, `shadow-card` or `shadow-overlay` instead of
 * both classes staying on the element.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      shadow: ["card", "overlay", "lift", "lift-pressed"],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
