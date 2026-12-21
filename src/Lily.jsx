const OUTER = 'M100 160 C85 134 84 92 100 50 C116 92 115 134 100 160 Z'
const INNER = 'M100 160 C79 136 79 104 100 76 C121 104 121 136 100 160 Z'
const OUTER_VEIN = 'M100 150 L100 64'
const INNER_VEIN = 'M100 150 L100 88'

// open / closed = rotation angle in degrees. Drawn back to front.
const PETALS = [
  { id: 'oL', d: OUTER, vein: OUTER_VEIN, open: -60, closed: -8, inner: false },
  { id: 'oR', d: OUTER, vein: OUTER_VEIN, open: 60, closed: 8, inner: false },
  { id: 'oC', d: OUTER, vein: OUTER_VEIN, open: 0, closed: 0, inner: false },
  { id: 'iL', d: INNER, vein: INNER_VEIN, open: -30, closed: -4, inner: true },
  { id: 'iR', d: INNER, vein: INNER_VEIN, open: 30, closed: 4, inner: true },
  { id: 'iC', d: INNER, vein: INNER_VEIN, open: 0, closed: 0, inner: true },
]

const STAMENS = [
  [80, 106],
  [90, 95],
  [100, 91],
  [110, 95],
  [120, 106],
]

export default function Lily() {
  return (
    <div className="lily" aria-hidden="true">
      <div className="lily-glow" />
      <svg viewBox="0 30 200 150">
        <defs>
          <linearGradient id="petalOuter" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" style={{ stopColor: 'var(--petal-base)' }} />
            <stop offset="0.4" style={{ stopColor: 'var(--petal-base)' }} />
            <stop offset="1" style={{ stopColor: 'var(--petal-tip)' }} />
          </linearGradient>
          <linearGradient id="petalInner" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" style={{ stopColor: 'var(--petal-base)' }} />
            <stop offset="0.45" style={{ stopColor: 'var(--petal-base)' }} />
            <stop offset="1" style={{ stopColor: 'var(--petal-inner)' }} />
          </linearGradient>
        </defs>

        {PETALS.map((p) => (
          <g
            key={p.id}
            className={`petal ${p.inner ? 'inner' : ''}`}
            style={{ '--a': `${p.open}deg`, '--c': `${p.closed}deg` }}
          >
            <path
              d={p.d}
              className="petal-shape"
              fill={`url(#${p.inner ? 'petalInner' : 'petalOuter'})`}
            />
            <path d={p.vein} className="vein" />
          </g>
        ))}

        <g className="stamens">
          {STAMENS.map(([x, y]) => (
            <g key={x}>
              <path
                className="filament"
                d={`M100 156 Q ${100 + (x - 100) * 0.35} 130 ${x} ${y}`}
              />
              <ellipse
                className="anther"
                cx={x}
                cy={y}
                rx="2.6"
                ry="6"
                transform={`rotate(${(x - 100) * 0.6} ${x} ${y})`}
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}