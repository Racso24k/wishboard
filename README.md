# Wishboard

Tablero personal para registrar lo que quiero conseguir: principalmente cosas materiales (componentes del setup, el próximo celular, accesorios, vehículo) y, en segundo lugar, metas de vida y estudio (terminar Ingeniería de Software, estudiar Ingeniería Civil).

Para cada deseo guardo cuánto cuesta, cuánto llevo ahorrado y si ya lo compré. Para cada meta, sus hitos y el avance.

Incluye a **Michi**, una mascota animada con IA: le escribo o le hablo ("agrega un monitor de 1200 soles al setup", "abona 200 a la gráfica", "¿cuánto me falta para el vehículo?") y ella hace los cambios, responde con mis datos y recuerda lo que le pido.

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
- **Asistente Michi:** ver la sección de abajo.
- **Apariencia:** tema oscuro, claro o según el sistema; idioma español o inglés.
- Responsive: barra inferior y chat a pantalla completa en celular.

## Asistente con IA (Michi)

Botón flotante con un gato animado (o `Ctrl + K` / `⌘ + K`). Tiene cinco estados: reposo, escuchando, pensando, hablando y feliz.

**Qué puede hacer**

| Pedido de ejemplo | Qué hace |
| --- | --- |
| "Agrega una silla gamer de 900 soles" | Crea el deseo, elige categoría y, si aplica, lo asigna a la pieza del setup |
| "Abona 200 al vehículo" / "retira 50" | Registra o retira ahorro |
| "Ya compré el teclado" | Lo marca como comprado |
| "¿Qué tengo con prioridad alta?" / "¿cuánto me falta en total?" | Responde con los datos reales del tablero |
| "Crea la meta aprender inglés con hitos A2, B1 y B2" | Crea la meta con sus hitos |
| "Marca como hecho el primer hito de Software" | Actualiza hitos y estado de la meta |
| "Recuerda que mi presupuesto mensual es 500" | Lo guarda en su memoria y lo usa en conversaciones futuras |
| "Olvida lo del presupuesto" | Borra ese recuerdo |

Cada cambio aparece como etiqueta bajo la respuesta y se puede revertir con **Deshacer cambios**.

**Voz:** el botón de micrófono usa el dictado del navegador (Web Speech API): funciona en Chrome, Edge y Safari, no en Firefox. Si le hablas, te responde en voz alta; también puedes activar que siempre lea sus respuestas.

**Memoria:** guarda el historial del chat (últimos 120 mensajes, envía los 20 más recientes como contexto) y una lista de recuerdos que se ve y se borra en Ajustes > Asistente.

**Configuración (una sola vez)**

1. Crear una API key gratis en Google AI Studio: https://aistudio.google.com/apikey
2. Pegarla en el chat o en Ajustes > Asistente.
3. Opcional: "Probar y cargar modelos" lista los modelos de Gemini disponibles para tu key. Por defecto usa `gemini-flash-latest`, un alias que Google apunta al Flash más reciente.

La key se guarda solo en el `localStorage` de tu navegador; nunca va al repositorio. En el plan gratuito Google puede usar lo que se envía para mejorar sus productos, así que no conviene pasarle datos sensibles.

## Decisiones de diseño

| Decisión | Por qué |
| --- | --- |
| **React 19 + Vite + TypeScript** | Arranque rápido, tipado del modelo de datos y build estático listo para GitHub Pages. |
| **Tailwind CSS v4** | Estilos directamente en los componentes, tema oscuro con la variante `dark:` y clases propias (`card`, `btn-primary`, `input`) definidas con `@utility` en `src/index.css`. |
| **Zustand con `persist`** | Un solo store pequeño con todas las acciones, guardado automático en `localStorage` (clave `wishboard-v1`, versionada para migraciones futuras). |
| **Sin backend** | Cero costo y cero configuración. El límite es que los datos viven en un solo navegador; por eso existe el respaldo JSON. |
| **Gemini llamado desde el navegador** | Tiene plan gratuito y permite function calling por REST sin backend. Cada usuario usa su propia key. |
| **Function calling** | El modelo no edita datos directamente: pide ejecutar herramientas (`add_wish`, `add_savings`, `save_memory`...) que validan los argumentos y usan las mismas acciones del store que la interfaz. |
| **Contexto en cada turno** | Se envía una foto compacta de los datos (con ids) y los recuerdos en el system prompt; así responde con información real y puede referirse a cada elemento. |
| **Modelo configurable** | Los nombres de modelos de Gemini cambian seguido; el alias `gemini-flash-latest` más el botón para listar modelos evita que la app se rompa. |
| **Web Speech API** | Dictado y lectura en voz alta nativos del navegador, sin costo ni dependencias. |
| **Deshacer por turno** | Antes de cada respuesta se guarda una foto de los datos; si la IA se equivoca, se vuelve atrás con un clic. |
| **i18n propio** | Dos diccionarios tipados (`es.ts`, `en.ts`) y un hook `useT()`; sin librerías extra para dos idiomas. |
| **HashRouter** | GitHub Pages no resuelve rutas del lado del servidor; con `#/deseos` una recarga nunca da 404. |
| **`base: './'` en Vite** | El mismo build funciona en localhost y en `racso24k.github.io/wishboard/`. |
| **Montos "cubiertos"** | Un deseo comprado cuenta su precio completo; uno pendiente cuenta lo ahorrado (sin pasar del precio). Así los totales del inicio y del setup son coherentes. |
| **Organización por features** | Cada sección vive en su carpeta con sus componentes; lo compartido está en `components/` y la lógica pura en `lib/`. |

## Estructura

```
src/
├── App.tsx                 rutas
├── i18n/                   diccionarios es/en y hook useT()
├── main.tsx
├── index.css               Tailwind + utilidades propias
├── types/                  modelo de datos (Wish, Goal, Category...)
├── store/
│   ├── useWishStore.ts     deseos, metas, setup, tema e idioma
│   └── useAssistantStore.ts config del asistente, chat y memorias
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
    ├── settings/
    └── assistant/
        ├── AssistantWidget.tsx  botón flotante y atajo de teclado
        ├── ChatPanel.tsx        chat, voz, deshacer
        ├── Mascot.tsx           gato animado en SVG
        ├── agent.ts             system prompt, contexto y ciclo de herramientas
        ├── tools.ts             declaraciones y ejecución de funciones
        ├── gemini.ts            cliente REST de Gemini
        └── speech.ts            dictado y lectura en voz alta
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

- Sincronización entre dispositivos con Supabase (plan gratuito) y login (también resolvería guardar la API key fuera del navegador).
- Que Michi busque precios reales en tiendas peruanas.
- Historial de abonos por deseo y gráfico de ahorro por mes.
- Meta de ahorro mensual y estimación de en cuánto tiempo se alcanza cada deseo.
- Reordenar deseos arrastrando.
