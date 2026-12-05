import type { CSSProperties } from 'react'
import type { MascotColor } from '../../store/useAssistantStore'
import { PALETTES } from './mascotPalette'

export type MascotState = 'idle' | 'listening' | 'thinking' | 'talking' | 'happy'

interface Props {
  state?: MascotState
  color?: MascotColor
  size?: number
  className?: string
}

/** Gato animado en SVG. Las animaciones viven en index.css (clases .mascot-*). */
export function Mascot({ state = 'idle', color = 'naranja', size = 64, className = '' }: Props) {
  const happy = state === 'happy'
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={`mascot mascot-${state} ${className}`}
      style={PALETTES[color] as CSSProperties}
      aria-hidden="true"
    >
      {/* anillo cuando escucha */}
      <circle className="mascot-ring" cx="60" cy="64" r="50" fill="none" stroke="#10b981" strokeWidth="3" />

      <g className="mascot-body">
        {/* orejas */}
        <g className="mascot-ear-l">
          <path d="M22 52 L28 12 L54 34 Z" fill="var(--cat-main)" />
          <path d="M29 42 L32 22 L46 34 Z" fill="var(--cat-inner)" />
        </g>
        <g className="mascot-ear-r">
          <path d="M98 52 L92 12 L66 34 Z" fill="var(--cat-main)" />
          <path d="M91 42 L88 22 L74 34 Z" fill="var(--cat-inner)" />
        </g>

        {/* cabeza */}
        <ellipse cx="60" cy="66" rx="44" ry="40" fill="var(--cat-main)" />
        <path d="M52 30 q2 8 0 14 M60 28 q2 9 0 16 M68 30 q2 8 0 14" stroke="var(--cat-stripe)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <ellipse cx="60" cy="84" rx="26" ry="18" fill="var(--cat-light)" />

        {/* mejillas */}
        <circle cx="33" cy="80" r="6" fill="var(--cat-inner)" opacity="0.55" />
        <circle cx="87" cy="80" r="6" fill="var(--cat-inner)" opacity="0.55" />

        {/* ojos */}
        {happy ? (
          <g stroke="var(--cat-eye)" strokeWidth="3.5" strokeLinecap="round" fill="none">
            <path d="M38 64 q7 -8 14 0" />
            <path d="M68 64 q7 -8 14 0" />
          </g>
        ) : (
          <g className="mascot-eyes">
            <g className="mascot-eye">
              <ellipse cx="45" cy="63" rx="6" ry="8" fill="var(--cat-eye)" />
              <circle cx="47" cy="60" r="2.2" fill="#fff" />
            </g>
            <g className="mascot-eye">
              <ellipse cx="75" cy="63" rx="6" ry="8" fill="var(--cat-eye)" />
              <circle cx="77" cy="60" r="2.2" fill="#fff" />
            </g>
          </g>
        )}

        {/* nariz y boca */}
        <path d="M56 75 h8 l-4 4 z" fill="#f472b6" />
        {state === 'talking' ? (
          <ellipse className="mascot-mouth-talk" cx="60" cy="86" rx="5" ry="4" fill="#7f1d1d" />
        ) : (
          <path d={happy ? 'M50 82 q10 12 20 0' : 'M52 82 q4 4 8 0 q4 4 8 0'} stroke="#7c2d12" strokeWidth="2.2" fill={happy ? '#7f1d1d' : 'none'} strokeLinecap="round" />
        )}

        {/* bigotes */}
        <g stroke="var(--cat-stripe)" strokeWidth="1.6" strokeLinecap="round" opacity="0.8">
          <path d="M28 76 L10 72 M28 81 L10 83" />
          <path d="M92 76 L110 72 M92 81 L110 83" />
        </g>
      </g>

      {/* puntos cuando piensa */}
      <g className="mascot-dots" fill="#38bdf8">
        <circle cx="94" cy="16" r="4" />
        <circle cx="105" cy="10" r="4" />
        <circle cx="116" cy="4" r="3.5" />
      </g>

      {/* brillos cuando está feliz */}
      <g className="mascot-sparkles" fill="#facc15">
        <path d="M12 20 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" />
        <path d="M104 26 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" />
      </g>
    </svg>
  )
}
