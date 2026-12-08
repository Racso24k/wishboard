import type { AppData, Category } from '../types'

export const FALLBACK_CATEGORY_ID = 'otros'

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'setup', name: 'Setup', icon: 'monitor' },
  { id: 'celular', name: 'Celular', icon: 'smartphone' },
  { id: 'accesorios', name: 'Accesorios', icon: 'headphones' },
  { id: 'vehiculo', name: 'Vehículo', icon: 'car' },
  { id: 'ropa', name: 'Ropa', icon: 'shirt' },
  { id: FALLBACK_CATEGORY_ID, name: 'Otros', icon: 'package' },
]

const now = new Date().toISOString()

/**
 * Datos de ejemplo que se cargan la primera vez.
 * Los precios son referenciales: edítalos o empieza en blanco desde Ajustes.
 */
export function createSeedData(): AppData {
  return {
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    wishes: [
      {
        id: 'seed-gpu',
        name: 'Tarjeta gráfica',
        categoryId: 'setup',
        price: 2500,
        priority: 'alta',
        status: 'ahorrando',
        saved: 900,
        notes: 'Ejemplo: cambia el nombre por el modelo exacto que quieres.',
        createdAt: now,
      },
      {
        id: 'seed-monitor',
        name: 'Monitor 27" 144 Hz',
        categoryId: 'setup',
        price: 1100,
        priority: 'media',
        status: 'deseado',
        saved: 0,
        createdAt: now,
      },
      {
        id: 'seed-keyboard',
        name: 'Teclado mecánico',
        categoryId: 'setup',
        price: 350,
        priority: 'baja',
        status: 'ahorrando',
        saved: 350,
        notes: 'Ya está completo el ahorro: solo falta comprarlo.',
        createdAt: now,
      },
      {
        id: 'seed-phone',
        name: 'Próximo celular',
        categoryId: 'celular',
        price: 4000,
        priority: 'media',
        status: 'deseado',
        saved: 0,
        createdAt: now,
      },
      {
        id: 'seed-vehicle',
        name: 'Vehículo (auto o moto)',
        categoryId: 'vehiculo',
        price: 15000,
        priority: 'alta',
        status: 'ahorrando',
        saved: 1500,
        createdAt: now,
      },
    ],
    owned: [
      {
        id: 'seed-owned-phone',
        name: 'Celular (ejemplo)',
        categoryId: 'celular',
        price: 1800,
        currentValue: 900,
        purchaseYear: 2024,
        purchaseMonth: 3,
        acquisition: 'propio',
        notes: 'Ejemplo: cámbialo por algo que ya tengas.',
        createdAt: now,
      },
      {
        id: 'seed-owned-headphones',
        name: 'Audífonos (ejemplo)',
        categoryId: 'accesorios',
        price: 250,
        purchaseYear: 2025,
        purchaseMonth: 8,
        acquisition: 'propio',
        createdAt: now,
      },
    ],
    goals: [
      {
        id: 'seed-goal-software',
        title: 'Terminar Ingeniería de Software',
        description: 'Cerrar la carrera en la UPC y obtener el bachiller.',
        type: 'estudio',
        targetDate: '2028-07-31',
        status: 'en_progreso',
        progress: 0,
        milestones: [
          { id: 'm1', title: 'Aprobar los cursos del ciclo actual', done: false },
          { id: 'm2', title: 'Ponerme al día con los cursos atrasados', done: false },
          { id: 'm3', title: 'Trabajo de investigación', done: false },
          { id: 'm4', title: 'Obtener el bachiller', done: false },
        ],
        createdAt: now,
      },
      {
        id: 'seed-goal-civil',
        title: 'Estudiar Ingeniería Civil',
        description: 'Segunda carrera, después de terminar Software.',
        type: 'estudio',
        status: 'pendiente',
        progress: 0,
        milestones: [
          { id: 'm5', title: 'Investigar universidades y modalidades', done: false },
          { id: 'm6', title: 'Revisar convalidación de cursos', done: false },
          { id: 'm7', title: 'Ahorrar para la matrícula', done: false },
          { id: 'm8', title: 'Postular', done: false },
        ],
        createdAt: now,
      },
    ],
    setup: {
      gpu: 'seed-gpu',
      monitor: 'seed-monitor',
      keyboard: 'seed-keyboard',
    },
  }
}
