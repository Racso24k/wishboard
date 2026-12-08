const COLORS = ['bg-emerald-500', 'bg-sky-500', 'bg-violet-500', 'bg-amber-500', 'bg-rose-500', 'bg-teal-500']

function colorFor(seed: string) {
  let h = 0
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return COLORS[h % COLORS.length]
}

export function Avatar({ url, name, size = 40 }: { url?: string | null; name?: string | null; size?: number }) {
  const label = (name ?? '?').trim()
  if (url) {
    return <img src={url} alt={label} width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  }
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white uppercase ${colorFor(label)}`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-label={label}
    >
      {label.slice(0, 1) || '?'}
    </span>
  )
}
