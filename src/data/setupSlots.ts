import {
  Armchair,
  Box,
  CircuitBoard,
  Cpu,
  Gpu,
  HardDrive,
  Headphones,
  Keyboard,
  LampDesk,
  type LucideIcon,
  MemoryStick,
  Monitor,
  Mouse,
  Zap,
} from 'lucide-react'

export interface SetupSlotDef {
  key: string
  label: string
  icon: LucideIcon
  group: 'pc' | 'perifericos' | 'espacio'
}

export const SETUP_GROUPS: Record<SetupSlotDef['group'], string> = {
  pc: 'La PC',
  perifericos: 'Periféricos',
  espacio: 'Espacio de trabajo',
}

export const SETUP_SLOTS: SetupSlotDef[] = [
  { key: 'cpu', icon: Cpu, label: 'Procesador (CPU)', group: 'pc' },
  { key: 'gpu', icon: Gpu, label: 'Tarjeta gráfica (GPU)', group: 'pc' },
  { key: 'motherboard', icon: CircuitBoard, label: 'Placa madre', group: 'pc' },
  { key: 'ram', icon: MemoryStick, label: 'Memoria RAM', group: 'pc' },
  { key: 'storage', icon: HardDrive, label: 'Almacenamiento', group: 'pc' },
  { key: 'psu', icon: Zap, label: 'Fuente de poder', group: 'pc' },
  { key: 'case', icon: Box, label: 'Case', group: 'pc' },
  { key: 'monitor', icon: Monitor, label: 'Monitor', group: 'perifericos' },
  { key: 'keyboard', icon: Keyboard, label: 'Teclado', group: 'perifericos' },
  { key: 'mouse', icon: Mouse, label: 'Mouse', group: 'perifericos' },
  { key: 'headphones', icon: Headphones, label: 'Audífonos', group: 'perifericos' },
  { key: 'chair', icon: Armchair, label: 'Silla', group: 'espacio' },
  { key: 'desk', icon: LampDesk, label: 'Escritorio', group: 'espacio' },
]
