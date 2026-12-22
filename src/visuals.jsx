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

/* ---------- Hijab Female Head Massage Visuals — NEW & BEAUTIFUL ---------- */
function TempleMassage({ variant }) {
  return (
    <svg
      className={`viz head-viz head-temples var-${variant || 'hold'}`}
      viewBox="0 0 280 230"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hijabGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.35" />
          <stop offset="40%" stopColor="var(--accent)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <circle cx="140" cy="115" r="92" className="v-aura" />

      {/* Background/Back folds of Hijab */}
      <path
        d="M72 226 Q60 174 140 170 Q220 174 208 226 Z"
        fill="var(--panel)"
        stroke="var(--accent)"
        strokeWidth="1.5"
        opacity="0.85"
      />

      {/* Shoulders & Hijab Chest Drape */}
      <path
        d="M68 226 Q86 166 140 162 Q194 166 212 226 Z"
        fill="url(#hijabGrad)"
        stroke="var(--accent)"
        strokeWidth="1.8"
      />

      {/* Hijab Hood / Outer Wrap */}
      <path
        d="M86 112 Q80 34 140 32 Q200 34 194 112 Q190 158 140 178 Q90 158 86 112 Z"
        fill="var(--panel)"
        stroke="var(--accent)"
        strokeWidth="2.2"
      />

      {/* Elegant Hijab Front Drape Fold */}
      <path
        d="M98 148 Q140 184 182 148 Q192 196 140 220 Q88 196 98 148 Z"
        fill="url(#hijabGrad)"
        stroke="var(--accent)"
        strokeWidth="1.4"
        opacity="0.9"
      />

      {/* Hijab inner folds / pleat shadows */}
      <path d="M140 32 Q105 38 92 84 Q120 48 140 46 Q160 48 188 84 Q175 38 140 32 Z" fill="var(--accent)" opacity="0.12" />
      <path d="M88 116 Q108 152 140 178" fill="none" stroke="var(--accent)" strokeWidth="1.5" opacity="0.3" />
      <path d="M192 116 Q172 152 140 178" fill="none" stroke="var(--accent)" strokeWidth="1.5" opacity="0.3" />

      {/* Serene Female Face Cutout */}
      <ellipse cx="140" cy="112" rx="42" ry="50" className="v-skin" />

      {/* Hijab Inner Cap / Underscarf peak */}
      <path d="M106 74 Q140 64 174 74 Q140 56 106 74 Z" fill="var(--accent)" opacity="0.45" />

      {/* Beautiful serene facial features */}
      {/* Peaceful closed eyes with long curved lashes */}
      <path d="M112 114 Q121 119 130 114" fill="none" stroke="var(--ink)" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />
      <path d="M108 112 Q112 111 114 114" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      <path d="M128 112 Q132 111 134 114" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />

      <path d="M150 114 Q159 119 168 114" fill="none" stroke="var(--ink)" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />
      <path d="M146 112 Q150 111 152 114" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      <path d="M166 112 Q170 111 172 114" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />

      {/* Delicate Eyebrows */}
      <path d="M108 100 Q121 95 132 99" fill="none" stroke="var(--ink)" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
      <path d="M148 99 Q159 95 172 100" fill="none" stroke="var(--ink)" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />

      {/* Soft blush & tranquil smile */}
      <circle cx="112" cy="125" r="6" fill="var(--accent)" opacity="0.22" />
      <circle cx="168" cy="125" r="6" fill="var(--accent)" opacity="0.22" />
      <path d="M131 138 Q140 143 149 138" className="v-smile" />

      {/* Temple pulse rings */}
      <circle cx="94" cy="102" r="14" className="hm-ring hm-ring-l" />
      <circle cx="186" cy="102" r="14" className="hm-ring hm-ring-r" />

      {/* Guide circles */}
      <circle cx="94" cy="102" r="20" className="v-guide" strokeDasharray="4 5" />
      <circle cx="186" cy="102" r="20" className="v-guide" strokeDasharray="4 5" />

      {/* Left & Right Fingertips circling the temples */}
      <g className="hm-finger-l">
        <circle cx="94" cy="102" r="7" className="hm-tip" />
        <circle cx="84" cy="109" r="5.5" className="hm-tip hm-tip-2" />
      </g>
      <g className="hm-finger-r">
        <circle cx="186" cy="102" r="7" className="hm-tip" />
        <circle cx="196" cy="109" r="5.5" className="hm-tip hm-tip-2" />
      </g>
    </svg>
  )
}

function BrowSweep({ variant }) {
  return (
    <svg
      className={`viz head-viz head-brow var-${variant || 'sweep'}`}
      viewBox="0 0 280 230"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hijabGrad2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.35" />
          <stop offset="40%" stopColor="var(--accent)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <circle cx="140" cy="115" r="92" className="v-aura" />

      {/* Background/Back folds of Hijab */}
      <path
        d="M72 226 Q60 174 140 170 Q220 174 208 226 Z"
        fill="var(--panel)"
        stroke="var(--accent)"
        strokeWidth="1.5"
        opacity="0.85"
      />

      {/* Shoulders & Hijab Chest Drape */}
      <path
        d="M68 226 Q86 166 140 162 Q194 166 212 226 Z"
        fill="url(#hijabGrad2)"
        stroke="var(--accent)"
        strokeWidth="1.8"
      />

      {/* Hijab Hood / Outer Wrap */}
      <path
        d="M86 112 Q80 34 140 32 Q200 34 194 112 Q190 158 140 178 Q90 158 86 112 Z"
        fill="var(--panel)"
        stroke="var(--accent)"
        strokeWidth="2.2"
      />

      {/* Elegant Hijab Front Drape Fold */}
      <path
        d="M98 148 Q140 184 182 148 Q192 196 140 220 Q88 196 98 148 Z"
        fill="url(#hijabGrad2)"
        stroke="var(--accent)"
        strokeWidth="1.4"
        opacity="0.9"
      />

      {/* Hijab inner folds / pleat shadows */}
      <path d="M140 32 Q105 38 92 84 Q120 48 140 46 Q160 48 188 84 Q175 38 140 32 Z" fill="var(--accent)" opacity="0.12" />
      <path d="M88 116 Q108 152 140 178" fill="none" stroke="var(--accent)" strokeWidth="1.5" opacity="0.3" />
      <path d="M192 116 Q172 152 140 178" fill="none" stroke="var(--accent)" strokeWidth="1.5" opacity="0.3" />

      {/* Serene Female Face Cutout */}
      <ellipse cx="140" cy="112" rx="42" ry="50" className="v-skin" />

      {/* Hijab Inner Cap / Underscarf peak */}
      <path d="M106 74 Q140 64 174 74 Q140 56 106 74 Z" fill="var(--accent)" opacity="0.45" />

      {/* Beautiful serene facial features */}
      {/* Peaceful closed eyes with long curved lashes */}
      <path d="M112 114 Q121 119 130 114" fill="none" stroke="var(--ink)" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />
      <path d="M108 112 Q112 111 114 114" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      <path d="M128 112 Q132 111 134 114" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />

      <path d="M150 114 Q159 119 168 114" fill="none" stroke="var(--ink)" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />
      <path d="M146 112 Q150 111 152 114" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      <path d="M166 112 Q170 111 172 114" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />

      {/* Delicate Eyebrows */}
      <path d="M110 98 Q122 93 133 97" fill="none" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
      <path d="M147 97 Q158 93 170 98" fill="none" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />

      {/* Soft blush & tranquil smile */}
      <circle cx="112" cy="125" r="6" fill="var(--accent)" opacity="0.22" />
      <circle cx="168" cy="125" r="6" fill="var(--accent)" opacity="0.22" />
      <path d="M131 138 Q140 143 149 138" className="v-smile" />

      {/* Outward sweep guide arcs */}
      <path d="M132 93 Q114 86 96 98" className="v-guide" strokeDasharray="4 5" />
      <path d="M148 93 Q166 86 184 98" className="v-guide" strokeDasharray="4 5" />

      {/* Inner brow focus dots */}
      <circle cx="132" cy="94" r="4" fill="var(--accent)" opacity="0.35" />
      <circle cx="148" cy="94" r="4" fill="var(--accent)" opacity="0.35" />

      {/* Sweeping fingertips */}
      <g className="hm-sweep-l">
        <circle cx="132" cy="94" r="7" className="hm-tip" />
      </g>
      <g className="hm-sweep-r">
        <circle cx="148" cy="94" r="7" className="hm-tip" />
      </g>
    </svg>
  )
}

function BaseSkullPress({ variant }) {
  return (
    <svg
      className={`viz head-viz head-base var-${variant || 'hold'}`}
      viewBox="0 0 280 230"
      aria-hidden="true"
    >
      <circle cx="140" cy="115" r="88" className="v-aura" />

      <g className="hm-head-nod">
        {/* Shoulders & back of neck */}
        <path d="M84 226 Q92 178 140 176 Q188 178 196 226 Z" className="v-shirt" />
        <path d="M120 184 L122 140 L158 140 L160 184 Z" className="v-skin" />

        {/* Ears (seen from behind) */}
        <ellipse cx="90" cy="110" rx="8" ry="13" className="v-skin" />
        <ellipse cx="190" cy="110" rx="8" ry="13" className="v-skin" />

        {/* Back of head */}
        <ellipse cx="140" cy="102" rx="48" ry="54" className="v-hair" />
        <path d="M108 144 Q140 132 172 144 Q166 158 140 160 Q114 158 108 144 Z" className="v-skin" opacity="0.25" />

        {/* Base-of-skull pressure rings */}
        <circle cx="121" cy="144" r="13" className="hm-ring hm-ring-l" />
        <circle cx="159" cy="144" r="13" className="hm-ring hm-ring-r" />

        {/* Fingertips pressing gently upward */}
        <g className="hm-base-press">
          <circle cx="121" cy="144" r="7.5" className="hm-tip" />
          <circle cx="159" cy="144" r="7.5" className="hm-tip" />
          <path d="M121 168 L121 156" className="v-arrow" />
          <path d="M159 168 L159 156" className="v-arrow" />
        </g>
      </g>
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
/* ---------- Hands & Wrists — UPGRADED ---------- */
function HandWrist({ variant }) {
  const down = variant === 'down'
  return (
    <svg className="viz" viewBox="0 0 240 200" aria-hidden="true" style={{ overflow: 'visible' }}>
      <style>{`
        @keyframes wristFlexDown {
          0%, 15% { transform: rotate(0deg); }
          50%, 75% { transform: rotate(48deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes wristFlexUp {
          0%, 15% { transform: rotate(0deg); }
          50%, 75% { transform: rotate(-42deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes wristStretchGlow {
          0%, 15%, 100% { opacity: 0.1; }
          50%, 75% { opacity: 0.8; }
        }
        .wb-hand-down {
          transform-origin: 128px 98px;
          animation: wristFlexDown 4.2s ease-in-out infinite;
        }
        .wb-hand-up {
          transform-origin: 128px 98px;
          animation: wristFlexUp 4.2s ease-in-out infinite;
        }
        .wb-glow {
          animation: wristStretchGlow 4.2s ease-in-out infinite;
        }
      `}</style>

      <circle cx="120" cy="102" r="76" className="v-aura" />

      {/* Dashed motion guide arrow */}
      <g fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {down ? (
          <>
            <path d="M196 98 A68 68 0 0 1 166 156" strokeDasharray="5 6" />
            <path d="M165 147 L164 158 L175 156" />
          </>
        ) : (
          <>
            <path d="M196 98 A68 68 0 0 0 166 42" strokeDasharray="5 6" />
            <path d="M165 51 L164 40 L175 42" />
          </>
        )}
      </g>

      {/* Stretch highlight at wrist joint */}
      <path
        className="wb-glow"
        d={down ? 'M112 78 Q130 76 142 88' : 'M112 116 Q130 118 142 106'}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Connected horizontal forearm */}
      <path
        d="M22 82 L128 84 C138 84, 142 98, 136 106 C132 111, 126 112, 122 112 L22 116 Z"
        fill="#f6e3d3"
        stroke="var(--ink)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Soft sleeve cuff */}
      <path
        d="M16 78 L58 80 L58 118 L16 120 Z"
        fill="var(--accent)"
        opacity="0.24"
        stroke="var(--ink)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Articulated hand pivoting directly from wrist center (128, 98) */}
      <g className={down ? 'wb-hand-down' : 'wb-hand-up'}>
        {/* Far finger for subtle depth */}
        <path
          d="M166 94 L204 96 C210 96, 210 104, 204 105 L166 104 Z"
          fill="#edd4bf"
          stroke="var(--ink)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Smooth connected palm + fingers silhouette */}
        <path
          d="M122 88 C132 84, 148 85, 164 88 L204 91 C212 92, 212 103, 204 104 L174 104 C180 106, 180 113, 172 114 L154 114 C140 115, 130 113, 122 110 C116 106, 116 92, 122 88 Z"
          fill="#f6e3d3"
          stroke="var(--ink)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Natural thumb */}
        <path
          d="M134 108 C142 114, 154 118, 164 118 C169 118, 170 111, 164 109 C156 106, 148 103, 142 101"
          fill="#f6e3d3"
          stroke="var(--ink)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Subtle finger & knuckle lines */}
        <g fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round" opacity="0.35">
          <path d="M164 98 L202 99" />
          <path d="M144 90 L144 97" />
          <path d="M162 90 L162 96" />
        </g>
      </g>

      {/* Seamless wrist joint fill so no seam cuts across the bend */}
      <circle cx="128" cy="98" r="10.5" fill="#f6e3d3" />
    </svg>
  )
}

function HandFingers({ variant }) {
  const spread = variant === 'spread' || variant === 'open'
  return (
    <svg className="viz" viewBox="0 0 220 200" aria-hidden="true" style={{ overflow: 'visible' }}>
      <style>{`
        @keyframes spreadThumb {
          0%, 100% { transform: rotate(-6deg); }
          45%, 70% { transform: rotate(-28deg); }
        }
        @keyframes spreadIndex {
          0%, 100% { transform: rotate(-3deg); }
          45%, 70% { transform: rotate(-16deg); }
        }
        @keyframes spreadMiddle {
          0%, 100% { transform: scaleY(0.98); }
          45%, 70% { transform: scaleY(1.03); }
        }
        @keyframes spreadRing {
          0%, 100% { transform: rotate(3deg); }
          45%, 70% { transform: rotate(16deg); }
        }
        @keyframes spreadPinky {
          0%, 100% { transform: rotate(6deg); }
          45%, 70% { transform: rotate(26deg); }
        }
        @keyframes curlFinger {
          0%, 15%, 100% { transform: scaleY(1); }
          50%, 75% { transform: scaleY(0.62); }
        }
        @keyframes spreadCue {
          0%, 100% { opacity: 0.15; transform: scale(0.94); }
          45%, 70% { opacity: 0.85; transform: scale(1.04); }
        }
        .fs-thumb { transform-origin: 78px 128px; animation: spreadThumb 4s ease-in-out infinite; }
        .fs-index { transform-origin: 89px 94px; animation: spreadIndex 4s ease-in-out infinite; }
        .fs-middle { transform-origin: 110px 88px; animation: spreadMiddle 4s ease-in-out infinite; }
        .fs-ring { transform-origin: 131px 92px; animation: spreadRing 4s ease-in-out infinite; }
        .fs-pinky { transform-origin: 145px 104px; animation: spreadPinky 4s ease-in-out infinite; }
        .fs-curl { transform-origin: 110px 104px; animation: curlFinger 3.8s ease-in-out infinite; }
        .fs-cue { transform-origin: 110px 100px; animation: spreadCue 4s ease-in-out infinite; }
      `}</style>

      <circle cx="110" cy="100" r="78" className="v-aura" />

      {/* Outward spread guide arcs (only on spread/open step) */}
      {spread && (
        <g className="fs-cue" fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round">
          <path d="M40 94 A74 74 0 0 1 56 56" strokeDasharray="4 5" />
          <path d="M51 54 L58 55 L56 62" />
          <path d="M180 94 A74 74 0 0 0 164 56" strokeDasharray="4 5" />
          <path d="M169 54 L162 55 L164 62" />
        </g>
      )}

      {/* Connected wrist & forearm */}
      <path
        d="M84 140 L81 182 Q110 190 139 182 L136 140 Z"
        fill="#f6e3d3"
        stroke="var(--ink)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Soft sleeve cuff */}
      <path
        d="M78 164 Q110 172 142 164 L141 184 Q110 192 79 184 Z"
        fill="var(--accent)"
        opacity="0.22"
        stroke="var(--ink)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Fingers anchored seamlessly inside palm */}
      <g
        className={spread ? undefined : 'fs-curl'}
        fill="#f6e3d3"
        stroke="var(--ink)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          className={spread ? 'fs-thumb' : undefined}
          d="M82 134 C66 126, 48 112, 42 100 C39 94, 44 87, 51 90 C61 95, 74 108, 86 120 Z"
        />
        <path
          className={spread ? 'fs-index' : undefined}
          d="M81 100 L79 44 C79 37, 89 35, 92 43 L98 98 Z"
        />
        <path
          className={spread ? 'fs-middle' : undefined}
          d="M101 94 L103 33 C103 25, 117 25, 117 33 L119 94 Z"
        />
        <path
          className={spread ? 'fs-ring' : undefined}
          d="M122 98 L128 43 C130 35, 141 37, 140 45 L137 100 Z"
        />
        <path
          className={spread ? 'fs-pinky' : undefined}
          d="M137 108 L149 62 C151 55, 161 58, 159 66 L149 114 Z"
        />
      </g>

      {/* Main palm drawn on top so joints blend smoothly */}
      <path
        d="M84 146 C77 136, 75 118, 78 101 C80 91, 93 88, 108 88 C126 88, 142 93, 146 105 C150 119, 146 136, 136 146 Q110 153 84 146 Z"
        fill="#f6e3d3"
        stroke="var(--ink)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Seam-hiding wrist joint overlap */}
      <path d="M86 144 Q110 150 134 144" fill="none" stroke="#f6e3d3" strokeWidth="5" />

      {/* Subtle palm creases */}
      <g fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round" opacity="0.32">
        <path d="M90 118 Q112 110 136 116" />
        <path d="M94 134 Q106 124 114 112" />
      </g>
    </svg>
  )
}


/* ---------- Picker ---------- */
export default function Visual({ type, variant }) {
  switch (type) {
    case 'lily':
      return <Lily />
    case 'head-temples':
      return <TempleMassage variant={variant} />
    case 'head-brow':
      return <BrowSweep variant={variant} />
    case 'head-base':
      return <BaseSkullPress variant={variant} />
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
    default:
      return null
  }
}
