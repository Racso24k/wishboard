# Wishboard

Tablero personal para registrar lo que quiero conseguir: principalmente cosas materiales (componentes del setup, el próximo celular, accesorios, vehículo) y, en segundo lugar, metas de vida y estudio (terminar Ingeniería de Software, estudiar Ingeniería Civil).

Para cada deseo guardo cuánto cuesta, cuánto llevo ahorrado y si ya lo compré. Para cada meta, sus hitos y el avance. En **Mis cosas** registro lo que ya tengo, cuándo lo compré y cuánto pagué, para ver todo lo que ya logré.

Con una cuenta (Google, GitHub o correo) los datos se guardan en la nube y se puede conectar con amigos: ver lo que quieren y tienen (según lo que cada uno decida compartir) y publicar cosas como "quiero viajar a Cusco" con foto.

Incluye a **Michi**, una mascota animada con IA: le escribo o le hablo ("agrega un monitor de 1200 soles al setup", "abona 200 a la gráfica", "¿cuánto me falta para el vehículo?") y ella hace los cambios, responde con mis datos y recuerda lo que le pido.

## Repositorios

| Repo | Qué contiene |
| --- | --- |
| **wishboard** (este) | Frontend: landing (`/`) y app (`/app/`), React + Vite, publicado en GitHub Pages |
| [wishboard-backend](https://github.com/Racso24k/wishboard-backend) | Backend: esquema de Postgres, reglas RLS, auth y storage de Supabase, migraciones, pruebas de seguridad y despliegue |

El frontend solo necesita la URL y la clave pública del proyecto; toda la lógica de seguridad vive en el backend.

| Página | URL | Entrada |
| --- | --- | --- |
| Landing | https://racso24k.github.io/wishboard/ | `index.html` + `src/landing/` |
| App | https://racso24k.github.io/wishboard/app/ | `app/index.html` + `src/main.tsx` |
| Privacidad | https://racso24k.github.io/wishboard/privacidad/ | `privacidad/index.html` + `src/landing/Privacy.tsx` |

Los enlaces antiguos (`/wishboard/#/deseos`) se redirigen solos a `/wishboard/app/#/deseos`.

## Cómo correrlo en local

Requisitos: Node 20 o superior.

```bash
npm install
npm run dev
```

Abrir http://localhost:5173 (landing) y http://localhost:5173/app/ (app).

Para usar cuentas y comunidad en local, crea `.env.local` a partir de `.env.example` con la URL y la clave pública (publishable) del proyecto de Supabase. Sin ese archivo la app funciona igual, en modo solo local.

Otros comandos:

| Comando | Qué hace |
| --- | --- |
| `npm run build` | Compila TypeScript y genera `dist/` |
| `npm run preview` | Sirve el build de producción en local |
| `npm run lint` | Revisa el código con oxlint |

## Funcionalidades

- **Inicio:** total de lo que deseo, lo ahorrado, lo que falta y lo ya comprado; las 3 prioridades más altas; avance del setup y de las metas; aviso cuando el ahorro de un deseo ya está completo.
- **Mis cosas:** lo que ya tienes con precio pagado, mes y año de compra, cómo lo conseguiste (con tu dinero, regalo o compartido) y valor actual estimado opcional. Muestra total invertido, valor actual, lo comprado con tu propio dinero, cuánto tiempo lo tienes y agrupa por año. Al marcar un deseo como comprado pasa solo a Mis cosas.
- **Cuenta:** login con Google, GitHub o correo; perfil con nombre (privado), apodo, foto y bio; qué secciones ven tus amigos; estado de sincronización; eliminar la cuenta (borra fotos, perfil, tablero, amistades y publicaciones; se confirma escribiendo el apodo).
- **Comunidad:** publicaciones con foto, buscar personas por apodo, solicitudes de amistad, lista de amigos y perfil de cada amigo con lo que comparte.
- **Deseos:** tarjetas con imagen, precio en soles, barra de ahorro y estado. Filtros por categoría, estado y prioridad. Orden por prioridad, avance, precio o fecha. Botón "Abonar" para registrar ahorro (o retirarlo) y botón "Comprado".
- **Mi Setup:** 13 piezas (CPU, GPU, placa, RAM, almacenamiento, fuente, case, monitor, teclado, mouse, audífonos, silla, escritorio). Cada pieza se vincula a un deseo nuevo o existente y se calcula el costo total del setup y cuánto falta.
- **Metas:** tipo (estudio, personal, laboral), fecha objetivo e hitos con checkbox. El progreso sale de los hitos; si la meta no tiene hitos se usa un progreso manual. Al completar todos los hitos la meta pasa a "Logrado".
- **Logrados:** línea de tiempo con lo comprado y las metas cumplidas, con opción de deshacer.
- **Ajustes:** crear, renombrar, cambiar icono y eliminar categorías; exportar e importar respaldo JSON; empezar en blanco o recargar los ejemplos.
- **Imágenes automáticas:** al escribir el nombre de un deseo, una cosa o una meta se buscan fotos con licencia libre y se elige la primera; debajo aparecen otras opciones, una búsqueda con tus propias palabras, pegar URL o quitarla. Lo que agrega Michi también recibe imagen sola. Detalle abajo.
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
| "Tengo un iPhone que compré en marzo de 2024 por 4500" | Lo registra en Mis cosas |
| "Recuerda que mi presupuesto mensual es 500" | Lo guarda en su memoria y lo usa en conversaciones futuras |
| "Olvida lo del presupuesto" | Borra ese recuerdo |

Cada cambio aparece como etiqueta bajo la respuesta y se puede revertir con **Deshacer cambios**.

**Voz:** el botón de micrófono usa primero el dictado del navegador (Web Speech API), que muestra el texto mientras hablas; funciona en Chrome, Edge y Safari. Brave, Arc, Opera y Firefox no tienen ese servicio (en los Chromium falla al instante con el error `network`), así que en ese caso la app graba el audio con `MediaRecorder` y lo transcribe Gemini con la misma API key. El cambio se recuerda en `localStorage` (`wishboard-voice-mode`). En los dos modos la escucha termina sola tras una pausa de unos 2 segundos o al tocar el botón otra vez, y si algo falla se muestra el motivo (micrófono bloqueado, sin micrófono, no se oyó nada). Si le hablas, te responde en voz alta; también puedes activar que siempre lea sus respuestas.

**Memoria:** guarda el historial del chat (últimos 120 mensajes, envía los 20 más recientes como contexto) y una lista de recuerdos que se ve y se borra en Ajustes > Asistente. Con cuenta, los recuerdos se sincronizan con el tablero; el chat se queda en el dispositivo. Si tienes apodo, Michi te llama solo por él.

**Configuración (una sola vez)**

1. Crear una API key gratis en Google AI Studio: https://aistudio.google.com/apikey
2. Pegarla en el chat o en Ajustes > Asistente.
3. Opcional: "Probar y cargar modelos" lista los modelos de Gemini disponibles para tu key. Por defecto usa `gemini-flash-latest`, un alias que Google apunta al Flash más reciente.

La key se guarda solo en el `localStorage` de tu navegador; nunca va al repositorio. En el plan gratuito Google puede usar lo que se envía para mejorar sus productos, así que no conviene pasarle datos sensibles.

## Cuentas, nube y comunidad (Supabase)

### Arquitectura

```
Navegador (React)                       Supabase (Postgres + Auth + Storage)
┌──────────────────────────┐            ┌────────────────────────────────────┐
│ useWishStore (localStorage)│──upsert──▶│ boards        1 documento JSON/usuario│
│        ▲   cloudSync.ts    │◀─select───│ profiles      apodo, foto, bio,   │
│ useAuthStore (sesión)      │           │               qué comparte         │
│ community/api.ts           │──RLS─────▶│ profile_private nombre real       │
│                            │           │ friendships   solicitudes/amigos   │
│                            │──rpc─────▶│ get_friend_board() filtra secciones│
│                            │──upload──▶│ storage/media fotos                │
└──────────────────────────┘            └────────────────────────────────────┘
```

- **Local primero:** la app sigue funcionando sin cuenta. Al entrar, `cloudSync.ts` baja el tablero de la nube (o sube el local si la cuenta es nueva) y desde ahí cada cambio se sube con un debounce de 1.2 s. Al volver a la pestaña se baja lo más nuevo si otro dispositivo cambió algo. Estrategia "último en escribir gana".
- **Si el dispositivo tenía datos propios y la cuenta también:** se pregunta cuáles conservar.
- **Al cerrar sesión** se sube lo pendiente y se limpia el navegador (útil en equipos compartidos).

### Seguridad y privacidad

Toda la seguridad está en la base de datos con **Row Level Security**; la clave del frontend es pública y por sí sola no permite leer nada.

| Tabla / función | Quién puede leer | Quién puede escribir |
| --- | --- | --- |
| `profiles` (apodo, foto, bio, qué comparte) | Usuarios con perfil completo (para buscar amigos) y el dueño | Solo el dueño |
| `profile_private` (nombre real) | Solo el dueño | Solo el dueño |
| `boards` (todo el tablero) | Solo el dueño | Solo el dueño |
| `get_friend_board(id)` | Solo amigos aceptados | No escribe |
| `friendships` | Los dos involucrados | Envía quien tiene perfil; acepta solo el destinatario; borra cualquiera |
| `posts` | El autor y sus amigos | Solo el autor (con perfil completo) |
| `storage/media` | Público por URL (nombres con uuid) | Cada usuario solo en su carpeta `uid/` |

`get_friend_board` devuelve solo las secciones que el dueño activó en "Qué ven tus amigos". Nunca devuelve las notas y, si no comparte ahorros, quita el monto ahorrado de cada deseo. El nombre real nunca sale de `profile_private`; en la app y para Michi cada persona es solo su apodo.

### Archivos clave

```
src/lib/supabase.ts                  cliente (PKCE) y subida de imágenes redimensionadas
src/lib/cloudSync.ts                 sincronización del tablero
src/store/useAuthStore.ts            sesión, perfil, login y logout
src/features/account/                login, perfil, privacidad
src/features/community/              publicaciones, amigos, búsqueda, perfil de amigo
```

### Configuración

El esquema, las reglas RLS, la configuración de auth y su despliegue están en [wishboard-backend](https://github.com/Racso24k/wishboard-backend), con su propio README. Aquí solo hace falta:

- **Local:** `.env.local` a partir de `.env.example` con `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.
- **GitHub Actions:** las mismas dos variables como variables de repositorio (Settings > Secrets and variables > Actions > Variables). Son valores públicos.

**Tipos de la base de datos:** `src/types/database.ts` es una copia de `types/database.ts` del backend, generado con `supabase gen types`. El cliente se crea como `createClient<Database>()`, así que si cambia una tabla o una función el build del frontend marca dónde. Para actualizarlo: `npm run types:sync`. Las columnas JSON (el tablero) se convierten de forma explícita en `src/lib/cloudSync.ts` y `src/features/community/api.ts`.

**Política de privacidad:** `/privacidad/` explica qué datos se guardan, con quién se comparten y cómo borrarlos. Es requisito de Google para abrir el login a cualquier persona; si cambia algo de los datos, actualizar `src/landing/privacyCopy.ts` y su fecha.

Si cambia la URL donde se publica la app, hay que agregarla a `additional_redirect_urls` en `supabase/config.jsonc` del backend; ya se aceptan `racso24k.github.io/wishboard/**` y `localhost`.

### Límites conocidos del plan gratuito

- **Google en modo prueba:** solo entran los correos agregados como "usuarios de prueba" en Google Cloud (hasta 100). Para abrirlo a todos hay que publicar la app, lo que exige un dominio propio verificado y una política de privacidad. Mientras tanto, los amigos pueden entrar con GitHub o con correo.
- **Correo:** la confirmación de correo está desactivada porque el servidor de correo incluido en Supabase solo envía a miembros del equipo. Para recuperar contraseñas o confirmar correos hace falta configurar un SMTP propio (por ejemplo Resend, que tiene plan gratis) en `auth.email.smtp`.
- **Pausa por inactividad:** un proyecto gratis de Supabase se pausa tras una semana sin uso; se reactiva desde el dashboard.
- **Sincronización:** último en escribir gana; si editas en dos dispositivos a la vez, se conserva el último cambio.

## Imágenes automáticas

`src/lib/imageSearch.ts` y `src/components/ImagePicker.tsx`.

- **Fuentes:** Wikimedia Commons y Openverse. Son gratis, no piden key, aceptan pedidos desde el navegador y sus imágenes tienen licencia libre (Creative Commons o dominio público). Se guarda el autor y la licencia en `imageCredit` y se muestra al pasar el mouse.
- **Búsqueda en inglés:** estas fuentes responden bien a términos cortos en inglés ("graphics card") y mal a frases en español ("Monitor 27 pulgadas" no devuelve nada). Si hay API key de Gemini, Gemini propone 3 búsquedas de específica a genérica; si no, un diccionario local traduce las palabras comunes (tarjeta gráfica, audífonos, moto, ingeniería civil...) y conserva marcas y modelos (RTX 4070, iPhone, Cusco). Como respaldo se usa la categoría o el tipo de meta.
- **Cuándo se reemplaza:** solo si el elemento empezó sin imagen y el usuario no eligió una a mano. Al editar algo que ya tiene foto no se toca.
- Las fotos de productos muy nuevos o modelos exactos pueden no existir con licencia libre; en ese caso sale una foto genérica de la categoría y se puede pegar la URL de la tienda.

## Decisiones de diseño

| Decisión | Por qué |
| --- | --- |
| **React 19 + Vite + TypeScript** | Arranque rápido, tipado del modelo de datos y build estático listo para GitHub Pages. |
| **Tailwind CSS v4** | Estilos directamente en los componentes, tema oscuro con la variante `dark:` y clases propias (`card`, `btn-primary`, `input`) definidas con `@utility` en `src/index.css`. |
| **Zustand con `persist`** | Un solo store pequeño con todas las acciones, guardado automático en `localStorage` (clave `wishboard-v1`, versionada para migraciones futuras). |
| **Local primero + Supabase opcional** | La app funciona sin cuenta (localStorage). Con cuenta, Supabase da login, Postgres con RLS y almacenamiento de fotos gratis, sin escribir un backend propio. |
| **Tablero como un documento JSON** | El store del frontend ya tiene la forma del tablero; guardarlo entero en `boards.data` evita duplicar el modelo en tablas y mantiene la sincronización simple. Lo que necesita consultas entre usuarios (perfiles, amistades, publicaciones) sí está normalizado. |
| **Filtrado en la base, no en el cliente** | `get_friend_board` es `security definer` y decide qué secciones devolver; el navegador de un amigo nunca recibe lo que no se comparte. |
| **PKCE** | El login con Google/GitHub vuelve con `?code=` en la query, compatible con el `#/ruta` del HashRouter. |
| **Fotos redimensionadas en el navegador** | Avatares a 512 px y publicaciones a 1280 px en WebP antes de subir: ahorra espacio del plan gratuito y datos móviles. |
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
index.html                  landing
app/index.html              app
privacidad/index.html       política de privacidad
public/landing/             capturas de la app usadas en la landing e imagen para redes (og.png)
src/
├── landing/                landing (Landing.tsx, copy.ts) y privacidad (Privacy.tsx, privacyCopy.ts)
├── App.tsx                 rutas
├── i18n/                   diccionarios es/en y hook useT()
├── main.tsx                entrada de la app
├── index.css               Tailwind + utilidades propias
├── types/                  modelo de datos (Wish, Goal, Category...)
├── store/
│   ├── useWishStore.ts     deseos, cosas, metas, setup, tema e idioma
│   ├── useAssistantStore.ts config del asistente, chat y memorias
│   └── useAuthStore.ts     sesión y perfil
├── data/
│   ├── seed.ts             categorías por defecto y datos de ejemplo
│   └── setupSlots.ts       piezas del setup
├── lib/
│   ├── format.ts           moneda S/, fechas, ids
│   ├── wish.ts             cálculos de progreso y etiquetas
│   ├── icons.ts            iconos disponibles para categorías
│   ├── owned.ts            totales y "lo tienes hace..." de Mis cosas
│   ├── supabase.ts         cliente y subida de imágenes
│   ├── cloudSync.ts        sincronización con la nube
│   └── backup.ts           exportar e importar JSON
├── components/             Layout, Modal y componentes de UI
└── features/
    ├── dashboard/
    ├── wishes/
    ├── owned/              Mis cosas
    ├── setup/
    ├── goals/
    ├── achieved/
    ├── settings/
    ├── account/            login, perfil, privacidad
    ├── community/          publicaciones, amigos, perfil de amigo
    └── assistant/
        ├── AssistantWidget.tsx  botón flotante y atajo de teclado
        ├── ChatPanel.tsx        chat, voz, deshacer
        ├── Mascot.tsx           gato animado en SVG
        ├── agent.ts             system prompt, contexto y ciclo de herramientas
        ├── tools.ts             declaraciones y ejecución de funciones
        ├── gemini.ts            cliente REST de Gemini
        └── speech.ts            entrada por voz (dictado o grabación + Gemini) y lectura en voz alta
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

OwnedItem {
  id, name, categoryId, imageUrl?, price, currentValue?,
  purchaseYear, purchaseMonth, acquisition: 'propio' | 'regalo' | 'compartido',
  notes?, fromWishId?, createdAt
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

Cada push a `main` ejecuta `.github/workflows/deploy.yml`, que compila las dos páginas (Vite multipágina, ver `vite.config.ts`) y las publica en GitHub Pages:

- Landing: https://racso24k.github.io/wishboard/
- App: https://racso24k.github.io/wishboard/app/

Las capturas de la landing se generan desde la app con datos de ejemplo (Playwright, 1280 x 820 y 390 x 780) y se guardan en WebP.

## Ideas para siguientes versiones

- Notificaciones de solicitudes de amistad en tiempo real (Supabase Realtime).
- Reacciones y comentarios en publicaciones.
- Dominio propio para publicar el login de Google a cualquier usuario.
- Que Michi busque precios reales en tiendas peruanas.
- Historial de abonos por deseo y gráfico de ahorro por mes.
- Meta de ahorro mensual y estimación de en cuánto tiempo se alcanza cada deseo.
- Reordenar deseos arrastrando.
