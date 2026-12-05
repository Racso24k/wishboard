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
  icon: LucideIcon
  group: 'pc' | 'perifericos' | 'espacio'
}

export const SETUP_GROUPS: SetupSlotDef['group'][] = ['pc', 'perifericos', 'espacio']

export const SETUP_SLOTS: SetupSlotDef[] = [
  { key: 'cpu', icon: Cpu, group: 'pc' },
  { key: 'gpu', icon: Gpu, group: 'pc' },
  { key: 'motherboard', icon: CircuitBoard, group: 'pc' },
  { key: 'ram', icon: MemoryStick, group: 'pc' },
  { key: 'storage', icon: HardDrive, group: 'pc' },
  { key: 'psu', icon: Zap, group: 'pc' },
  { key: 'case', icon: Box, group: 'pc' },
  { key: 'monitor', icon: Monitor, group: 'perifericos' },
  { key: 'keyboard', icon: Keyboard, group: 'perifericos' },
  { key: 'mouse', icon: Mouse, group: 'perifericos' },
  { key: 'headphones', icon: Headphones, group: 'perifericos' },
  { key: 'chair', icon: Armchair, group: 'espacio' },
  { key: 'desk', icon: LampDesk, group: 'espacio' },
]
