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

export const CATEGORY_ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  monitor: { icon: Monitor, label: 'Monitor' },
  cpu: { icon: Cpu, label: 'Hardware' },
  smartphone: { icon: Smartphone, label: 'Celular' },
  headphones: { icon: Headphones, label: 'Audio' },
  gamepad: { icon: Gamepad2, label: 'Gaming' },
  watch: { icon: Watch, label: 'Reloj' },
  car: { icon: Car, label: 'Vehículo' },
  shirt: { icon: Shirt, label: 'Ropa' },
  home: { icon: Home, label: 'Casa' },
  book: { icon: BookOpen, label: 'Libros' },
  dumbbell: { icon: Dumbbell, label: 'Deporte' },
  package: { icon: Package, label: 'Otros' },
}

export function getCategoryIcon(key: string): LucideIcon {
  return CATEGORY_ICONS[key]?.icon ?? Package
}
