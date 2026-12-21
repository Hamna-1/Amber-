import Lily from './Lily.jsx'

/* ---------- Eyes (a pair, with lashes) ---------- */
const ALMOND = 'M20 70 Q100 5 180 70 Q100 135 20 70 Z'
const P0 = [20, 70]
const P1 = [100, 5]
const P2 = [180, 70]

function lashPath(t) {
  const u = 1 - t
  const x = u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0]
  const y = u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]
  const dx = 2 * u * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0])
  const dy = 2 * u * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1])
  const len = Math.hypot(dx, dy)
  const tx = dx / len
  const ty = dy / len
  const nx = ty
  const ny = -tx
  const l = 9 + 10 * Math.sin(Math.PI * t)
  const sway = (t - 0.5) * 18
  const ex = x + nx * l + tx * sway
  const ey = y + ny * l + ty * sway
  const cx = x + nx * l * 0.6
  const cy = y + ny * l * 0.6
  return `M${x.toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`
}

const LASHES = [0.08, 0.16, 0.24, 0.32, 0.4, 0.5, 0.6, 0.68, 0.76, 0.84, 0.92].map(lashPath)

function OneEye({ id }) {
  return (
    <svg className="eye-svg" viewBox="0 0 200 140" aria-hidden="true">
      <defs>
        <clipPath id={`clip-${id}`}>
          <path d={ALMOND} />
        </clipPath>
      </defs>
      <path d={ALMOND} className="sclera" />
      <g clipPath={`url(#clip-${id})`}>
        <g className="gazer">
          <g className="iris-set">
            <circle className="iris" cx="100" cy="70" r="25" />
            <circle className="iris-inner" cx="100" cy="70" r="16" />
            <circle className="pupil" cx="100" cy="70" r="9" />
            <circle className="shine" cx="92" cy="61" r="4.5" />
          </g>
        </g>
        <rect className="lid" x="18" y="34" width="164" height="72" />
      </g>
      <path d={ALMOND} className="outline" />
      <g className="lashes">
        {LASHES.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  )
}

function EyePair({ mode, variant }) {
  return (
    <div className="eye-pair" data-mode={mode} data-variant={variant} aria-hidden="true">
      <OneEye id="l" />
      <OneEye id="r" />
    </div>
  )
}

function FarScene() {
  return (
    <svg className="far-scene" viewBox="0 0 400 100" aria-hidden="true">
      <path className="hills" d="M0 70 L60 48 L110 66 L170 40 L230 64 L290 44 L340 62 L400 50 L400 100 L0 100 Z" />
      <line className="horizon" x1="0" y1="70" x2="400" y2="70" />
      <circle className="sun" cx="335" cy="26" r="12" />
      <line className="gaze-line" x1="100" y1="0" x2="190" y2="66" />
      <line className="gaze-line" x1="300" y1="0" x2="210" y2="66" />
      <circle className="focus" cx="200" cy="66" r="5" />
      <text className="cap" x="200" y="92" textAnchor="middle">20 feet (6 metres) away</text>
    </svg>
  )
}

function Far({ variant }) {
  return (
    <div className="far">
      <EyePair mode="far" variant={variant} />
      <FarScene />
      <div className="chips" data-variant={variant}>
        <span className="chip">20 minutes</span>
        <span className="chip">20 feet</span>
        <span className="chip">20 seconds</span>
      </div>
    </div>
  )
}

/* ---------- Palming ---------- */
const PALM_FINGERS = [
  { x: -30, len: 36 },
  { x: -15, len: 46 },
  { x: 0, len: 42 },
  { x: 15, len: 32 },
]

function PalmShapes() {
  return (
    <>
      {PALM_FINGERS.map((f) => (
        <rect key={f.x} x={f.x} y={-f.len} width={15} height={f.len + 14} rx={7.5} />
      ))}
      <rect x={-30} y={-6} width={60} height={56} rx={22} />
      <rect x={24} y={14} width={34} height={15} rx={7.5} transform="rotate(-28 24 21)" />
    </>
  )
}

function Palm({ side }) {
  return (
    <g className={`palm palm-${side}`}>
      <g className="glow">
        <circle r="100" fill="url(#warmGlow)" />
      </g>
      <g className="h-line">
        <PalmShapes />
      </g>
      <g className="h-fill">
        <PalmShapes />
      </g>
    </g>
  )
}

function Palming({ variant }) {
  return (
    <svg className="palming" viewBox="0 0 400 240" data-variant={variant} aria-hidden="true">
      <defs>
        <radialGradient id="warmGlow">
          <stop offset="0" stopColor="#FFC15E" stopOpacity="1" />
          <stop offset="0.45" stopColor="#FF9A3C" stopOpacity="0.6" />
          <stop offset="1" stopColor="#FF8A2B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect className="dark" x="0" y="0" width="400" height="240" />
      <ellipse className="face" cx="200" cy="124" rx="98" ry="108" />
      <Palm side="l" />
      <Palm side="r" />
    </svg>
  )
}

/* ---------- Body figure ---------- */
const TORSO = 'M56 340 L62 164 Q64 128 98 121 L142 121 Q176 128 178 164 L184 340 Z'

const ARM = {
  l: { s: [66, 140], e: [50, 198], w: [46, 244], h: [45, 258] },
  r: { s: [174, 140], e: [190, 198], w: [194, 244], h: [195, 258] },
}

function HeadShapes() {
  return (
    <>
      <rect x={106} y={86} width={28} height={44} rx={12} />
      <ellipse cx={120} cy={58} rx={27} ry={32} />
      <ellipse cx={92} cy={62} rx={5} ry={9} />
      <ellipse cx={148} cy={62} rx={5} ry={9} />
    </>
  )
}

function Arm({ side }) {
  const { s, e, w, h } = ARM[side]
  const upper = `M${s[0]} ${s[1]} L${e[0]} ${e[1]}`
  const fore = `M${e[0]} ${e[1]} L${w[0]} ${w[1]}`
  const hand = `M${w[0]} ${w[1]} L${h[0]} ${h[1]}`
  return (
    <g className={`arm ${side}`} style={{ transformOrigin: `${s[0]}px ${s[1]}px` }}>
      <g className="limb-o">
        <path d={upper} style={{ strokeWidth: 32 }} />
        <path d={fore} style={{ strokeWidth: 28 }} />
        <path d={hand} style={{ strokeWidth: 30 }} />
      </g>
      <g className="limb-f">
        <path d={upper} style={{ strokeWidth: 26 }} />
        <path d={fore} style={{ strokeWidth: 22 }} />
        <path d={hand} style={{ strokeWidth: 24 }} />
      </g>
    </g>
  )
}

function Orbit({ cx, cy, side }) {
  return (
    <g className={`orbit ${side}`} style={{ transformOrigin: `${cx}px ${cy}px` }}>
      <circle className="ring" cx={cx} cy={cy} r="30" />
      <circle className="dot" cx={cx} cy={cy - 30} r="4.5" />
    </g>
  )
}

function Figure({ mode, variant }) {
  return (
    <svg className="figure" viewBox="0 0 240 290" data-mode={mode} data-variant={variant} aria-hidden="true">
      {mode === 'twist' && <rect className="chair-back" x="30" y="190" width="180" height="130" rx="28" />}

      <g className="body">
        <g className="head" style={{ transformOrigin: '120px 120px' }}>
          <g className="s-line">
            <HeadShapes />
          </g>
          <g className="s-fill">
            <HeadShapes />
          </g>
          <path
            className="hair"
            d="M93 54 Q92 24 120 24 Q148 24 147 54 Q140 40 120 38 Q100 40 93 54 Z"
          />
          <g className="face">
            <circle className="feature" cx="109" cy="60" r="2.6" />
            <circle className="feature" cx="131" cy="60" r="2.6" />
            <path className="smile" d="M111 73 Q120 80 129 73" />
          </g>
        </g>

        <g className="core" style={{ transformOrigin: '120px 200px' }}>
          <g className="s-line">
            <path d={TORSO} />
          </g>
          <g className="s-fill">
            <path d={TORSO} />
          </g>

          <ellipse className="chest-glow" cx="120" cy="168" rx="42" ry="26" />
          <ellipse className="stretch neck-l" cx="104" cy="104" rx="12" ry="18" />
          <ellipse className="stretch neck-r" cx="136" cy="104" rx="12" ry="18" />
          <ellipse className="stretch flank-l" cx="72" cy="205" rx="14" ry="38" />
          <ellipse className="stretch flank-r" cx="168" cy="205" rx="14" ry="38" />

          <Arm side="l" />
          <Arm side="r" />

          {mode === 'shoulders' && (
            <>
              <Orbit cx={66} cy={140} side="l" />
              <Orbit cx={174} cy={140} side="r" />
            </>
          )}
        </g>
      </g>

      {mode === 'twist' && (
        <>
          <g className="turn-arrow l">
            <path d="M100 14 Q64 4 36 26" />
            <path d="M40.5 14.8 L36 26 L47.9 24.3" />
          </g>
          <g className="turn-arrow r">
            <path d="M140 14 Q176 4 204 26" />
            <path d="M199.5 14.8 L204 26 L192.1 24.3" />
          </g>
        </>
      )}
    </svg>
  )
}

/* ---------- Hand and wrist ---------- */
const FINGERS = [
  { y: 60, len: 56 },
  { y: 75, len: 64 },
  { y: 90, len: 58 },
  { y: 105, len: 44 },
]

function HandShapes() {
  return (
    <>
      <rect x={128} y={49} width={54} height={18} rx={9} transform="rotate(-35 128 58)" />
      {FINGERS.map((f, i) => (
        <g key={f.y} className={`finger f${i}`} style={{ transformOrigin: `164px ${f.y + 7.5}px` }}>
          <rect x={164} y={f.y} width={f.len} height={15} rx={7.5} />
        </g>
      ))}
      <rect x={96} y={56} width={84} height={68} rx={26} />
    </>
  )
}

function Hand({ mode, variant }) {
  return (
    <svg className="hand-fig" viewBox="-20 0 280 180" data-mode={mode} data-variant={variant} aria-hidden="true">
      <circle className="wrist-glow" cx="108" cy="90" r="26" />
      <g className="h-line">
        <rect x={-20} y={66} width={130} height={48} rx={22} />
        <g className="hand">
          <HandShapes />
        </g>
      </g>
      <g className="h-fill">
        <rect x={-20} y={66} width={130} height={48} rx={22} />
        <g className="hand">
          <HandShapes />
        </g>
      </g>
      <g className="hand">
        <path className="finger-lines" d="M184 75 H214 M184 90 H216 M184 105 H200" />
      </g>
    </svg>
  )
}

/* ---------- Picker ---------- */
export default function Visual({ type, variant }) {
  switch (type) {
    case 'lily':
      return <Lily />
    case 'eye-far':
      return <Far variant={variant} />
    case 'eye-circles':
      return <EyePair mode="circles" variant={variant} />
    case 'eye-blink':
      return <EyePair mode="blink" variant={variant} />
    case 'eye-palming':
      return <Palming variant={variant} />
    case 'body-shoulders':
      return <Figure mode="shoulders" variant={variant} />
    case 'body-neck':
      return <Figure mode="neck" variant={variant} />
    case 'body-chest':
      return <Figure mode="chest" variant={variant} />
    case 'body-bend':
      return <Figure mode="bend" variant={variant} />
    case 'top-twist':
      return <Figure mode="twist" variant={variant} />
    case 'hand-wrist':
      return <Hand mode="wrist" variant={variant} />
    case 'hand-fingers':
      return <Hand mode="fingers" variant={variant} />
    default:
      return null
  }
}