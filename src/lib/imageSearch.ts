/**
 * Búsqueda automática de imágenes con licencia libre para deseos, cosas y metas.
 *
 * Fuentes (gratis, sin key, con CORS):
 *   - Wikimedia Commons: fotos de productos y lugares con licencia CC o dominio público.
 *   - Openverse: buscador de imágenes CC (Flickr, museos, Wikimedia...).
 *
 * Estas fuentes encuentran mucho mejor con términos cortos en inglés ("graphics card") que con
 * frases en español ("Monitor 27 pulgadas"). Por eso el nombre se convierte primero en búsquedas
 * en inglés: con Gemini si el usuario tiene key, y si no con un diccionario local.
 */
import { generateText } from '../features/assistant/gemini'
import { useAssistantStore } from '../store/useAssistantStore'

export interface ImageCandidate {
  /** imagen a mostrar (~600 px) */
  url: string
  /** miniatura para elegir */
  thumb: string
  /** autor y licencia, para dar crédito */
  credit: string
  /** página de la imagen en su fuente */
  pageUrl: string
  source: 'wikimedia' | 'openverse'
}

const strip = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

/** Frases en español (sin tildes) a términos de búsqueda en inglés. Las más largas primero. */
const PHRASES: [string, string][] = [
  ['tarjeta de video', 'graphics card'],
  ['tarjeta grafica', 'graphics card'],
  ['tarjeta madre', 'motherboard'],
  ['placa madre', 'motherboard'],
  ['fuente de poder', 'power supply unit'],
  ['fuente de alimentacion', 'power supply unit'],
  ['memoria ram', 'RAM memory module'],
  ['disco duro', 'hard disk drive'],
  ['disco solido', 'solid state drive'],
  ['teclado mecanico', 'mechanical keyboard'],
  ['silla gamer', 'gaming chair'],
  ['silla de escritorio', 'office chair'],
  ['brazo para monitor', 'monitor arm'],
  ['ingenieria civil', 'civil engineering'],
  ['ingenieria de software', 'software engineering'],
  ['ingenieria de sistemas', 'computer engineering'],
  ['licencia de conducir', 'driving license'],
  ['casa propia', 'house'],
  ['pc gamer', 'gaming computer'],
  ['tarjeta', 'card'],
  ['monitor', 'computer monitor'],
  ['pantalla', 'computer monitor'],
  ['teclado', 'computer keyboard'],
  ['mouse', 'computer mouse'],
  ['raton', 'computer mouse'],
  ['audifonos', 'headphones'],
  ['auriculares', 'headphones'],
  ['cascos', 'headphones'],
  ['celular', 'smartphone'],
  ['telefono', 'smartphone'],
  ['smartphone', 'smartphone'],
  ['laptop', 'laptop'],
  ['portatil', 'laptop'],
  ['computadora', 'computer'],
  ['procesador', 'CPU processor'],
  ['ssd', 'solid state drive'],
  ['ram', 'RAM memory module'],
  ['gabinete', 'computer case'],
  ['case', 'computer case'],
  ['silla', 'chair'],
  ['escritorio', 'desk'],
  ['microfono', 'microphone'],
  ['webcam', 'webcam'],
  ['camara', 'camera'],
  ['parlantes', 'speakers'],
  ['bocinas', 'speakers'],
  ['tablet', 'tablet computer'],
  ['tableta', 'tablet computer'],
  ['reloj', 'wristwatch'],
  ['smartwatch', 'smartwatch'],
  ['consola', 'video game console'],
  ['mando', 'game controller'],
  ['control', 'game controller'],
  ['impresora', 'printer'],
  ['router', 'wireless router'],
  ['lampara', 'desk lamp'],
  ['motocicleta', 'motorcycle'],
  ['moto', 'motorcycle'],
  ['auto', 'car'],
  ['carro', 'car'],
  ['vehiculo', 'car'],
  ['bicicleta', 'bicycle'],
  ['zapatillas', 'sneakers'],
  ['casaca', 'jacket'],
  ['mochila', 'backpack'],
  ['guitarra', 'guitar'],
  ['libro', 'book'],
  ['departamento', 'apartment building'],
  ['casa', 'house'],
  ['viaje', 'travel'],
  ['viajar', 'travel'],
  ['universidad', 'university campus'],
  ['titulo', 'graduation'],
  ['graduarme', 'graduation'],
  ['graduacion', 'graduation'],
  ['maestria', 'graduation'],
  ['ingles', 'english language learning'],
  ['idioma', 'language learning'],
  ['certificacion', 'certificate'],
  ['certificado', 'certificate'],
  ['practicas', 'office work'],
  ['trabajo', 'office work'],
  ['gimnasio', 'gym'],
  ['correr', 'running'],
  ['maraton', 'marathon'],
  ['ahorrar', 'piggy bank savings'],
  ['ahorro', 'piggy bank savings'],
]

/** Palabras que no aportan a la búsqueda. */
const STOP = new Set(
  'de del la el los las un una para con mi mis a al y o en por nuevo nueva terminar estudiar aprender lograr comprar tener sacar hacer conseguir pulgadas pulgada gb tb hz soles'.split(' '),
)

/** Categorías por defecto y tipos de meta a una búsqueda genérica de respaldo. */
const HINTS: Record<string, string> = {
  monitor: 'computer setup desk',
  cpu: 'computer hardware',
  smartphone: 'smartphone',
  headphones: 'headphones',
  gamepad: 'video game console',
  watch: 'wristwatch',
  car: 'car',
  shirt: 'clothing',
  home: 'home interior',
  book: 'books',
  dumbbell: 'gym fitness',
  package: '',
  estudio: 'university study',
  personal: '',
  laboral: 'office work',
}

/** Búsquedas en inglés de más específica a más genérica, sin usar IA. */
export function localQueries(name: string, hint?: string): string[] {
  const norm = strip(name)
  let rest = ` ${norm} `
  const translated: string[] = []
  for (const [es, en] of PHRASES) {
    const re = new RegExp(`\\b${es}\\b`)
    if (re.test(rest)) {
      if (!translated.includes(en)) translated.push(en)
      rest = rest.replace(re, ' ')
    }
  }
  // lo que no se tradujo: marcas, modelos y nombres propios (RTX 4070, iPhone, Cusco)
  const words = rest.split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w))
  // los números solo sirven junto a una marca o modelo (RTX 4070), no solos (27 pulgadas)
  const kept = words.some((w) => !/^\d+$/.test(w)) ? words : []
  const keptOriginal = name
    .split(/\s+/)
    .filter((w) => kept.includes(strip(w).replace(/[^a-z0-9]/g, '')))
    .join(' ')

  const queries: string[] = []
  if (translated.length) {
    if (keptOriginal) queries.push(`${keptOriginal} ${translated[0]}`)
    queries.push(translated.join(' '))
    if (translated.length > 1) queries.push(translated[0])
  } else if (name.trim()) {
    queries.push(name.trim())
    if (keptOriginal && keptOriginal !== name.trim()) queries.push(keptOriginal)
  }
  const fallback = hint ? (HINTS[hint] ?? hint) : ''
  if (fallback) queries.push(fallback)
  return [...new Set(queries.filter(Boolean))]
}

const aiCache = new Map<string, string[]>()

/** Con key de Gemini: pide 3 búsquedas en inglés. Si falla o tarda, usa el diccionario. */
async function buildQueries(name: string, hint?: string): Promise<string[]> {
  const local = localQueries(name, hint)
  const { apiKey, model } = useAssistantStore.getState()
  if (!apiKey) return local
  const cacheKey = `${name}|${hint ?? ''}`
  const cached = aiCache.get(cacheKey)
  if (cached) return cached
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 5000)
    const text = await generateText({
      apiKey,
      model,
      signal: controller.signal,
      prompt:
        'Convierte este elemento de un tablero de deseos y metas en 3 búsquedas de imágenes en inglés para Wikimedia Commons, ' +
        'de la más específica a la más genérica, de 1 a 4 palabras cada una. Conserva marcas y modelos. ' +
        'Para metas abstractas usa algo fotografiable (por ejemplo "civil engineering" para estudiar Ingeniería Civil). ' +
        `Responde solo un arreglo JSON de strings.\nElemento: ${name}\nCategoría: ${hint ?? 'ninguna'}`,
    })
    clearTimeout(timer)
    const parsed = JSON.parse(text.replace(/^```(json)?|```$/g, '').trim()) as unknown
    if (Array.isArray(parsed)) {
      const queries = [...new Set([...parsed.filter((q): q is string => typeof q === 'string' && q.trim() !== ''), ...local])].slice(0, 5)
      aiCache.set(cacheKey, queries)
      return queries
    }
  } catch {
    /* sin IA: diccionario */
  }
  return local
}

const stripHtml = (s = '') => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

async function searchWikimedia(query: string, limit: number): Promise<ImageCandidate[]> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'search',
    gsrnamespace: '6',
    gsrlimit: String(limit),
    gsrsearch: `${query} filetype:bitmap`,
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '640',
    iiextmetadatafilter: 'Artist|LicenseShortName',
  })
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`)
  const data = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          index: number
          title: string
          imageinfo?: {
            thumburl?: string
            descriptionurl?: string
            extmetadata?: { Artist?: { value?: string }; LicenseShortName?: { value?: string } }
          }[]
        }
      >
    }
  }
  return Object.values(data.query?.pages ?? {})
    .sort((a, b) => a.index - b.index)
    .flatMap((p) => {
      const info = p.imageinfo?.[0]
      if (!info?.thumburl) return []
      const artist = stripHtml(info.extmetadata?.Artist?.value)
      const license = stripHtml(info.extmetadata?.LicenseShortName?.value)
      return [
        {
          url: info.thumburl,
          thumb: info.thumburl.replace(/\/640px-/, '/200px-'),
          credit: [artist, license, 'Wikimedia Commons'].filter(Boolean).join(' · '),
          pageUrl: info.descriptionurl ?? '',
          source: 'wikimedia' as const,
        },
      ]
    })
}

async function searchOpenverse(query: string, limit: number): Promise<ImageCandidate[]> {
  const params = new URLSearchParams({ q: query, page_size: String(limit), mature: 'false' })
  const res = await fetch(`https://api.openverse.org/v1/images/?${params}`)
  const data = (await res.json()) as {
    results?: { thumbnail?: string; creator?: string; license?: string; license_version?: string; foreign_landing_url?: string }[]
  }
  return (data.results ?? []).flatMap((r) =>
    r.thumbnail
      ? [
          {
            url: r.thumbnail,
            thumb: r.thumbnail,
            credit: [r.creator, r.license && `CC ${r.license.toUpperCase()} ${r.license_version ?? ''}`.trim(), 'Openverse']
              .filter(Boolean)
              .join(' · '),
            pageUrl: r.foreign_landing_url ?? '',
            source: 'openverse' as const,
          },
        ]
      : [],
  )
}

/** Busca imágenes para un nombre; prueba búsquedas de específica a genérica hasta tener suficientes. */
export async function findImages(name: string, hint?: string, customQuery?: string): Promise<ImageCandidate[]> {
  const queries = customQuery ? [customQuery] : await buildQueries(name, hint)
  const seen = new Set<string>()
  const out: ImageCandidate[] = []
  for (const q of queries) {
    const [wm, ov] = await Promise.all([
      searchWikimedia(q, 6).catch(() => []),
      searchOpenverse(q, 6).catch(() => []),
    ])
    // intercala las dos fuentes, Wikimedia primero (suele tener la foto del producto)
    for (let i = 0; i < Math.max(wm.length, ov.length); i++) {
      for (const c of [wm[i], ov[i]]) {
        if (c && !seen.has(c.url)) {
          seen.add(c.url)
          out.push(c)
        }
      }
    }
    if (out.length >= 4) break
  }
  return out.slice(0, 8)
}

/** Primera imagen encontrada, para completar en segundo plano lo que agrega Michi. */
export async function firstImage(name: string, hint?: string): Promise<ImageCandidate | undefined> {
  return (await findImages(name, hint))[0]
}
