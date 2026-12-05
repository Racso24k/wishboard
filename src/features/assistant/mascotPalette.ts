import type { MascotColor } from '../../store/useAssistantStore'

export const PALETTES: Record<MascotColor, Record<string, string>> = {
  naranja: { '--cat-main': '#f59e0b', '--cat-light': '#fef3c7', '--cat-stripe': '#d97706', '--cat-eye': '#1f2937', '--cat-inner': '#fda4af' },
  gris: { '--cat-main': '#9ca3af', '--cat-light': '#f3f4f6', '--cat-stripe': '#6b7280', '--cat-eye': '#111827', '--cat-inner': '#fbcfe8' },
  negro: { '--cat-main': '#27272a', '--cat-light': '#52525b', '--cat-stripe': '#18181b', '--cat-eye': '#facc15', '--cat-inner': '#f9a8d4' },
  crema: { '--cat-main': '#ead7bd', '--cat-light': '#fffaf2', '--cat-stripe': '#c8a97e', '--cat-eye': '#3f2d1c', '--cat-inner': '#fecdd3' },
}

export const MASCOT_COLORS = Object.keys(PALETTES) as MascotColor[]
export const mascotSwatch = (color: MascotColor) => PALETTES[color]['--cat-main']
