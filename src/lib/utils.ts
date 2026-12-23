import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// The names that app/globals.css adds to the Tailwind theme. Without them, `text-15` and `shadow-raised` count as colors and remove a real color.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['13', '15', '17', '19', '22', '25', '26', '28', '32', '34', '38', '44', '50'],
      shadow: ['raised', 'raised-sm'],
      container: ['page', 'quiz'],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
