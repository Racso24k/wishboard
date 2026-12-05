# Wishboard

Tablero personal para registrar lo que quiero conseguir: principalmente cosas materiales (componentes del setup, el próximo celular, accesorios, vehículo) y, en segundo lugar, metas de vida y estudio (terminar Ingeniería de Software, estudiar Ingeniería Civil).

Para cada deseo guardo cuánto cuesta, cuánto llevo ahorrado y si ya lo compré. Para cada meta, sus hitos y el avance.

## Cómo correrlo en local

Requisitos: Node 20 o superior.

```bash
npm install
npm run dev
```

Abrir http://localhost:5173

Otros comandos:

| Comando | Qué hace |
| --- | --- |
| `npm run build` | Compila TypeScript y genera `dist/` |
| `npm run preview` | Sirve el build de producción en local |
| `npm run lint` | Revisa el código con oxlint |

## Funcionalidades

- **Inicio:** total de lo que deseo, lo ahorrado, lo que falta y lo ya comprado; las 3 prioridades más altas; avance del setup y de las metas; aviso cuando el ahorro de un deseo ya está completo.
- **Deseos:** tarjetas con imagen, precio en soles, barra de ahorro y estado. Filtros por categoría, estado y prioridad. Orden por prioridad, avance, precio o fecha. Botón "Abonar" para registrar ahorro (o retirarlo) y botón "Comprado".
- **Mi Setup:** 13 piezas (CPU, GPU, placa, RAM, almacenamiento, fuente, case, monitor, teclado, mouse, audífonos, silla, escritorio). Cada pieza se vincula a un deseo nuevo o existente y se calcula el costo total del setup y cuánto falta.
- **Metas:** tipo (estudio, personal, laboral), fecha objetivo e hitos con checkbox. El progreso sale de los hitos; si la meta no tiene hitos se usa un progreso manual. Al completar todos los hitos la meta pasa a "Logrado".
- **Logrados:** línea de tiempo con lo comprado y las metas cumplidas, con opción de deshacer.
- **Ajustes:** crear, renombrar, cambiar icono y eliminar categorías; exportar e importar respaldo JSON; empezar en blanco o recargar los ejemplos.
- Tema oscuro por defecto con opción de tema claro, interfaz en español, responsive (barra inferior en celular).

## Decisiones de diseño

| Decisión | Por qué |
| --- | --- |
| **React 19 + Vite + TypeScript** | Arranque rápido, tipado del modelo de datos y build estático listo para GitHub Pages. |
| **Tailwind CSS v4** | Estilos directamente en los componentes, tema oscuro con la variante `dark:` y clases propias (`card`, `btn-primary`, `input`) definidas con `@utility` en `src/index.css`. |
| **Zustand con `persist`** | Un solo store pequeño con todas las acciones, guardado automático en `localStorage` (clave `wishboard-v1`, versionada para migraciones futuras). |
| **Sin backend** | Cero costo y cero configuración. El límite es que los datos viven en un solo navegador; por eso existe el respaldo JSON. |
| **HashRouter** | GitHub Pages no resuelve rutas del lado del servidor; con `#/deseos` una recarga nunca da 404. |
| **`base: './'` en Vite** | El mismo build funciona en localhost y en `racso24k.github.io/wishboard/`. |
| **Montos "cubiertos"** | Un deseo comprado cuenta su precio completo; uno pendiente cuenta lo ahorrado (sin pasar del precio). Así los totales del inicio y del setup son coherentes. |
| **Organización por features** | Cada sección vive en su carpeta con sus componentes; lo compartido está en `components/` y la lógica pura en `lib/`. |

## Estructura

```
src/
├── App.tsx                 rutas
├── main.tsx
├── index.css               Tailwind + utilidades propias
├── types/                  modelo de datos (Wish, Goal, Category...)
├── store/useWishStore.ts   estado global y persistencia
├── data/
│   ├── seed.ts             categorías por defecto y datos de ejemplo
│   └── setupSlots.ts       piezas del setup
├── lib/
│   ├── format.ts           moneda S/, fechas, ids
│   ├── wish.ts             cálculos de progreso y etiquetas
│   ├── icons.ts            iconos disponibles para categorías
│   └── backup.ts           exportar e importar JSON
├── components/             Layout, Modal y componentes de UI
└── features/
    ├── dashboard/
    ├── wishes/
    ├── setup/
    ├── goals/
    ├── achieved/
    └── settings/
```

## Modelo de datos

```ts
Wish {
  id, name, categoryId, imageUrl?, price, link?,
  priority: 'alta' | 'media' | 'baja',
  status: 'deseado' | 'ahorrando' | 'comprado',
  saved, notes?, createdAt, purchasedAt?
}

Goal {
  id, title, description?, type: 'estudio' | 'personal' | 'laboral',
  targetDate?, status: 'pendiente' | 'en_progreso' | 'logrado',
  progress, milestones: { id, title, done }[], createdAt, achievedAt?
}

Category { id, name, icon }
SetupMap  { [slotKey]: wishId }
```

## Datos de ejemplo

La primera vez se cargan algunos deseos y dos metas con **precios referenciales**. Se pueden editar, o borrar todo con "Empezar en blanco" (en el inicio o en Ajustes). Al hacer cualquier cambio, el aviso de ejemplo desaparece.

Para usar una imagen: en la tienda, clic derecho sobre la foto del producto, "Copiar dirección de la imagen" y pegarla en el campo Imagen.

## Respaldo

Ajustes > Exportar JSON descarga `wishboard-respaldo-AAAA-MM-DD.json`. Importar reemplaza todos los datos actuales. Sirve para pasar los datos de la laptop al celular o para no perderlos si se limpia el navegador.

## Despliegue

Cada push a `main` ejecuta `.github/workflows/deploy.yml`, que compila y publica en GitHub Pages:

https://racso24k.github.io/wishboard/

## Ideas para siguientes versiones

- Sincronización entre dispositivos con Supabase (plan gratuito) y login.
- Historial de abonos por deseo y gráfico de ahorro por mes.
- Meta de ahorro mensual y estimación de en cuánto tiempo se alcanza cada deseo.
- Reordenar deseos arrastrando.
