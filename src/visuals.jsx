import Lily from './Lily.jsx'

/* ---------- Eyes (a pair, with lashes) — ORIGINAL ---------- */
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

/* ---------- Palming — ORIGINAL ---------- */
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

/* ---------- Neck, Shoulders & Back — NEW ---------- */
function SmoothFigure({ variant, mode }) {
  return (
    <svg
      className={`viz viz-body mode-${mode} var-${variant || 'idle'}`}
      viewBox="0 0 240 220"
      aria-hidden="true"
    >
      <circle cx="120" cy="108" r="82" className="v-aura" />

      {mode === 'twist' && (
        <rect x="64" y="128" width="112" height="72" rx="18" className="v-chair" />
      )}

      <path d="M74 214 L82 178 Q120 190 158 178 L166 214 Z" className="v-pants" />

      <g className="bf-torso-group">
        <path
          d="M84 184 Q78 134 72 114 Q72 96 96 92 L144 92 Q168 96 168 114 Q162 134 156 184 Z"
          className="v-shirt"
        />
        <path d="M98 93 Q120 112 142 93" className="v-collar" />

        <g className="bf-shoulder-l">
          <path d="M76 102 Q58 106 54 134 L50 166" className="v-sleeve-stroke" />
          <circle cx="50" cy="170" r="8.5" className="v-skin" />
        </g>
        <g className="bf-shoulder-r">
          <path d="M164 102 Q182 106 186 134 L190 166" className="v-sleeve-stroke" />
          <circle cx="190" cy="170" r="8.5" className="v-skin" />
        </g>

        {mode === 'bend' && (
          <path d="M76 102 Q68 58 112 38" className="v-bend-arm" />
        )}

        {mode === 'chest' && (
          <g className="v-motion">
            <path d="M56 118 Q38 110 38 92" className="v-arrow" />
            <path d="M32 98 L38 90 L44 98" className="v-arrow" />
            <path d="M184 118 Q202 110 202 92" className="v-arrow" />
            <path d="M196 98 L202 90 L208 98" className="v-arrow" />
          </g>
        )}

        <g className="bf-head-group">
          <path d="M107 96 L109 70 L131 70 L133 96 Q120 105 107 96 Z" className="v-skin" />
          <path d="M109 74 Q120 82 131 74 L131 70 L109 70 Z" fill="var(--ink)" opacity="0.08" />

          <ellipse cx="90" cy="52" rx="6" ry="9" className="v-skin" />
          <ellipse cx="150" cy="52" rx="6" ry="9" className="v-skin" />
          <ellipse cx="120" cy="50" rx="28" ry="32" className="v-skin" />

          <path
            d="M91 49 Q90 16 120 15 Q150 16 149 49 Q142 30 120 30 Q98 30 91 49 Z"
            className="v-hair"
          />

          <g className="bf-face">
            <circle cx="110" cy="50" r="2.8" fill="var(--ink)" />
            <circle cx="130" cy="50" r="2.8" fill="var(--ink)" />
            <circle cx="103" cy="58" r="4.5" fill="var(--accent)" opacity="0.18" />
            <circle cx="137" cy="58" r="4.5" fill="var(--accent)" opacity="0.18" />
            <path d="M113 61 Q120 67 127 61" className="v-smile" />
          </g>
        </g>
      </g>

      {mode === 'shoulders' && (
        <g className="v-motion">
          <path d="M44 96 A16 16 0 1 1 58 76" className="v-arrow" />
          <path d="M196 96 A16 16 0 1 0 182 76" className="v-arrow" />
        </g>
      )}
      {mode === 'neck' && (
        <g className="v-motion">
          <path d="M84 36 Q120 8 156 36" className="v-guide" strokeDasharray="5 6" />
        </g>
      )}
      {mode === 'twist' && (
        <g className="v-motion">
          <path d="M68 150 Q120 176 172 150" className="v-arrow" />
          <path d="M164 146 L174 150 L168 159" className="v-arrow" />
        </g>
      )}
    </svg>
  )
}

/* ---------- Hands & Wrists — NEW ---------- */
function HandWrist({ variant }) {
  const down = variant === 'down'
  return (
    <svg className="viz" viewBox="0 0 240 200" aria-hidden="true">
      <circle cx="120" cy="108" r="72" className="v-aura" />
      <rect x="28" y="96" width="96" height="32" rx="16" className="v-shirt" />
      <g className={`hw-hand ${down ? 'is-down' : 'is-up'}`} transform="translate(118 112)">
        <path d="M0 -13 L34 -14 Q46 -12 46 0 Q46 13 34 15 L0 13 Z" className="v-skin" />
        <path d="M40 -11 L68 -12" className="v-finger" />
        <path d="M44 -3 L74 -4" className="v-finger" />
        <path d="M44 5 L72 5" className="v-finger" />
        <path d="M40 12 L64 13" className="v-finger" />
        <path d="M16 -12 L26 -29" className="v-finger" />
      </g>
      <path d="M174 56 Q198 112 174 166" className="v-guide" strokeDasharray="5 6" />
      <path d={down ? 'M168 158 L174 168 L182 160' : 'M168 64 L174 54 L182 62'} className="v-arrow" />
    </svg>
  )
}

function HandFingers({ variant }) {
  const spread = variant === 'spread' || variant === 'open'
  return (
    <svg className="viz" viewBox="0 0 240 200" aria-hidden="true">
      <circle cx="120" cy="108" r="72" className="v-aura" />
      <g className={`hf-group ${spread ? 'is-spread' : 'is-curl'}`} transform="translate(120 126)">
        <rect x="-22" y="10" width="44" height="38" rx="14" className="v-shirt" />
        <path d="M-28 2 Q-28 -24 0 -24 Q28 -24 28 2 L24 20 L-24 20 Z" className="v-skin" />
        <g className="hf-f1"><path d="M-26 2 L-54 -20" className="v-finger" /></g>
        <g className="hf-f2"><path d="M-16 -18 L-28 -62" className="v-finger" /></g>
        <g className="hf-f3"><path d="M-2 -22 L-2 -72" className="v-finger" /></g>
        <g className="hf-f4"><path d="M12 -18 L24 -64" className="v-finger" /></g>
        <g className="hf-f5"><path d="M24 -6 L46 -40" className="v-finger" /></g>
      </g>
    </svg>
  )
}
/* ---------- Headache Relief — Amber Calm ---------- */
function HeadacheRelief({ variant }) {
  return (
    <svg
      className="viz headache-viz"
      viewBox="0 0 320 260"
      data-variant={variant}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="headacheAura">
          <stop offset="0%" stopColor="#FFC15E" stopOpacity="0.30" />
          <stop offset="60%" stopColor="#FF9A3C" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#FF9A3C" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="headacheSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F2C6A0" />
          <stop offset="100%" stopColor="#D9A17B" />
        </linearGradient>
      </defs>

      <circle className="headache-aura" cx="160" cy="125" r="115" fill="url(#headacheAura)" />

      <circle className="headache-orbit" cx="160" cy="125" r="90" />

      <g className="headache-person">
        <path
          d="M92 252 Q96 190 122 180 L198 180 Q224 190 228 252 Z"
          fill="#292C35"
          stroke="#444956"
          strokeWidth="2"
        />

        <path
          d="M135 174 L135 194 Q160 214 185 194 L185 174"
          fill="url(#headacheSkin)"
        />

        <ellipse
          cx="160"
          cy="112"
          rx="49"
          ry="60"
          fill="url(#headacheSkin)"
        />

        <path
          d="M111 111 Q100 45 160 43 Q220 45 209 111
             Q199 73 160 77 Q124 75 111 111 Z"
          fill="#252630"
        />

        <path
          d="M127 115 Q138 110 147 115"
          fill="none"
          stroke="#7B4C3A"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <path
          d="M173 115 Q182 110 193 115"
          fill="none"
          stroke="#7B4C3A"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <path
          d="M151 140 Q160 144 169 140"
          fill="none"
          stroke="#9A634E"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        <g className="headache-shoulders">
          <path
            d="M112 191 Q80 192 77 226"
            fill="none"
            stroke="#D9A17B"
            strokeWidth="20"
            strokeLinecap="round"
          />

          <path
            d="M208 191 Q240 192 243 226"
            fill="none"
            stroke="#D9A17B"
            strokeWidth="20"
            strokeLinecap="round"
          />
        </g>
      </g>

      <g className="headache-breath">
        <circle cx="160" cy="28" r="8" fill="#FFBD59" />
        <circle cx="160" cy="28" r="15" fill="#FFBD59" opacity="0.15" />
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
      return <SmoothFigure variant={variant} mode="shoulders" />
    case 'body-neck':
      return <SmoothFigure variant={variant} mode="neck" />
    case 'body-chest':
      return <SmoothFigure variant={variant} mode="chest" />
    case 'body-bend':
      return <SmoothFigure variant={variant} mode="bend" />
    case 'top-twist':
      return <SmoothFigure variant={variant} mode="twist" />
    case 'hand-wrist':
      return <HandWrist variant={variant} />
    case 'hand-fingers':
  return <HandFingers variant={variant} />

case 'headache-relief':
  return <HeadacheRelief variant={variant} />

default:
  return null
    
  }
}
