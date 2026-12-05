import {
  BookOpen,
  Car,
  Cpu,
  Dumbbell,
  Gamepad2,
  Headphones,
  Home,
  type LucideIcon,
  Monitor,
  Package,
  Shirt,
  Smartphone,
  Watch,
} from 'lucide-react'

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  monitor: Monitor,
  cpu: Cpu,
  smartphone: Smartphone,
  headphones: Headphones,
  gamepad: Gamepad2,
  watch: Watch,
  car: Car,
  shirt: Shirt,
  home: Home,
  book: BookOpen,
  dumbbell: Dumbbell,
  package: Package,
}

export function getCategoryIcon(key: string): LucideIcon {
  return CATEGORY_ICONS[key] ?? Package
}
