import Lily from './Lily.jsx'

function EyeFar({ variant }) {
  const far = variant === 'far'
  return (
    <svg className="viz" viewBox="0 0 240 200" aria-hidden="true">
      <g className={far ? 'ef-far' : 'ef-near'}>
        <rect x="34" y="42" width="172" height="106" rx="18" className="v-card" />
        <path d="M56 122 L92 84 L120 110 L148 76 L184 122 Z" className="v-soft-fill" />
        <circle cx="80" cy="68" r="10" className="v-accent-fill" />
      </g>
      <g className="ef-eye" transform="translate(120 162)">
        <path d="M-38 0 Q0 -26 38 0 Q0 26 -38 0 Z" className="v-eye-white" />
        <circle className={far ? 'ef-pupil-far' : 'ef-pupil-near'} cx="0" cy="0" r="9" fill="var(--ink)" />
        <circle cx="3" cy="-3" r="2.6" fill="#fff" opacity="0.9" />
      </g>
    </svg>
  )
}

function EyeCircles() {
  return (
    <svg className="viz" viewBox="0 0 240 200" aria-hidden="true">
      <circle cx="120" cy="100" r="66" className="v-guide" strokeDasharray="6 8" />
      <g transform="translate(120 100)">
        <path d="M-66 0 Q0 -44 66 0 Q0 44 -66 0 Z" className="v-eye-white" />
        <g className="ec-orbit">
          <circle cx="0" cy="-16" r="15" className="v-accent-fill" />
          <circle cx="0" cy="-16" r="7" fill="var(--ink)" />
          <circle cx="3" cy="-19" r="2.5" fill="#fff" opacity="0.9" />
        </g>
      </g>
    </svg>
  )
}

function EyeBlink() {
  return (
    <svg className="viz" viewBox="0 0 240 200" aria-hidden="true">
      <g transform="translate(76 102)">
        <path d="M-32 0 Q0 -22 32 0 Q0 22 -32 0 Z" className="v-eye-white" />
        <circle cx="0" cy="0" r="8" fill="var(--ink)" />
        <path d="M-33 0 Q0 -24 33 0 Q0 -2 -33 0 Z" className="eb-lid" />
      </g>
      <g transform="translate(164 102)">
        <path d="M-32 0 Q0 -22 32 0 Q0 22 -32 0 Z" className="v-eye-white" />
        <circle cx="0" cy="0" r="8" fill="var(--ink)" />
        <path d="M-33 0 Q0 -24 33 0 Q0 -2 -33 0 Z" className="eb-lid" />
      </g>
    </svg>
  )
}

function EyePalming({ variant }) {
  const cup = variant === 'cup'
  return (
    <svg className="viz" viewBox="0 0 240 200" aria-hidden="true">
      <g transform="translate(120 100)">
        <ellipse cx="0" cy="0" rx="54" ry="62" className="v-skin" />
        <path d="M-46 -18 Q-44 -64 0 -64 Q44 -64 46 -18 Q24 -38 0 -38 Q-24 -38 -46 -18 Z" className="v-hair" />
        <circle cx="-18" cy="-4" r="4" fill="var(--ink)" />
        <circle cx="18" cy="-4" r="4" fill="var(--ink)" />
        <path d="M-12 20 Q0 29 12 20" className="v-smile" />

        <g className={cup ? 'ep-hands-cup' : 'ep-hands-rub'}>
          <ellipse cx="-24" cy="-2" rx="22" ry="26" className="v-palm" />
          <ellipse cx="24" cy="-2" rx="22" ry="26" className="v-palm" />
        </g>
        {cup && <circle cx="0" cy="-2" r="56" className="v-glow-ring" />}
      </g>
    </svg>
  )
}

/* Improved smooth upper-body figure used for Neck, Shoulders, and Back */
function SmoothFigure({ variant, mode }) {
  return (
    <svg className={`viz viz-body mode-${mode} var-${variant || 'idle'}`} viewBox="0 0 240 220" aria-hidden="true">
      {/* Subtle aura / focus ring */}
      <circle cx="120" cy="108" r="82" className="v-aura" />

      {/* Chair back hint for seated back stretches */}
      {mode === 'twist' && (
        <rect x="64" y="128" width="112" height="72" rx="18" className="v-chair" />
      )}

      {/* Lower hips / seat base */}
      <path d="M74 214 L82 178 Q120 190 158 178 L166 214 Z" className="v-pants" />

      {/* Upper body pivots smoothly from hips for bend / twist */}
      <g className="bf-torso-group">
        {/* Soft torso silhouette (shirt/sweater) */}
        <path
          d="M84 184 Q78 134 72 114 Q72 96 96 92 L144 92 Q168 96 168 114 Q162 134 156 184 Z"
          className="v-shirt"
        />
        {/* Natural curved neckline */}
        <path d="M98 93 Q120 112 142 93" className="v-collar" />

        {/* Shoulders + relaxed arms */}
        <g className="bf-shoulder-l">
          <path d="M76 102 Q58 106 54 134 L50 166" className="v-sleeve-stroke" />
          <circle cx="50" cy="170" r="8.5" className="v-skin" />
        </g>
        <g className="bf-shoulder-r">
          <path d="M164 102 Q182 106 186 134 L190 166" className="v-sleeve-stroke" />
          <circle cx="190" cy="170" r="8.5" className="v-skin" />
        </g>

        {/* Overhead arm for seated side bend */}
        {mode === 'bend' && (
          <path d="M76 102 Q68 58 112 38" className="v-bend-arm" />
        )}

        {/* Open chest arc arrows */}
        {mode === 'chest' && (
          <g className="v-motion">
            <path d="M56 118 Q38 110 38 92" className="v-arrow" />
            <path d="M32 98 L38 90 L44 98" className="v-arrow" />
            <path d="M184 118 Q202 110 202 92" className="v-arrow" />
            <path d="M196 98 L202 90 L208 98" className="v-arrow" />
          </g>
        )}

        {/* Neck (tapered, connects smoothly into shirt collar) */}
        <g className="bf-head-group">
          <path d="M107 96 L109 70 L131 70 L133 96 Q120 105 107 96 Z" className="v-skin" />
          {/* Gentle shadow under chin */}
          <path d="M109 74 Q120 82 131 74 L131 70 L109 70 Z" fill="var(--ink)" opacity="0.08" />

          {/* Ears */}
          <ellipse cx="90" cy="52" rx="6" ry="9" className="v-skin" />
          <ellipse cx="150" cy="52" rx="6" ry="9" className="v-skin" />

          {/* Head */}
          <ellipse cx="120" cy="50" rx="28" ry="32" className="v-skin" />

          {/* Soft modern hair silhouette */}
          <path
            d="M91 49 Q90 16 120 15 Q150 16 149 49 Q142 30 120 30 Q98 30 91 49 Z"
            className="v-hair"
          />

          {/* Calm facial features */}
          <g className="bf-face">
            <circle cx="110" cy="50" r="2.8" fill="var(--ink)" />
            <circle cx="130" cy="50" r="2.8" fill="var(--ink)" />
            <circle cx="103" cy="58" r="4.5" fill="var(--accent)" opacity="0.18" />
            <circle cx="137" cy="58" r="4.5" fill="var(--accent)" opacity="0.18" />
            <path d="M113 61 Q120 67 127 61" className="v-smile" />
          </g>
        </g>
      </g>

      {/* Directional motion indicators */}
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

/* Improved Wrist Stretch visual */
function HandWrist({ variant }) {
  const down = variant === 'down'
  return (
    <svg className="viz" viewBox="0 0 240 200" aria-hidden="true">
      <circle cx="120" cy="108" r="72" className="v-aura" />
      {/* Forearm */}
      <rect x="28" y="96" width="96" height="32" rx="16" className="v-shirt" />
      {/* Wrist pivot + articulated hand */}
      <g className={`hw-hand ${down ? 'is-down' : 'is-up'}`} transform="translate(118 112)">
        {/* Palm */}
        <path d="M0 -13 L34 -14 Q46 -12 46 0 Q46 13 34 15 L0 13 Z" className="v-skin" />
        {/* Fingers */}
        <path d="M40 -11 L68 -12" className="v-finger" />
        <path d="M44 -3 L74 -4" className="v-finger" />
        <path d="M44 5 L72 5" className="v-finger" />
        <path d="M40 12 L64 13" className="v-finger" />
        {/* Thumb */}
        <path d="M16 -12 L26 -29" className="v-finger" />
      </g>
      {/* Curved motion guide */}
      <path d="M174 56 Q198 112 174 166" className="v-guide" strokeDasharray="5 6" />
      <path d={down ? 'M168 158 L174 168 L182 160' : 'M168 64 L174 54 L182 62'} className="v-arrow" />
    </svg>
  )
}

/* Improved Finger Stretch visual */
function HandFingers({ variant }) {
  const spread = variant === 'spread' || variant === 'open'
  return (
    <svg className="viz" viewBox="0 0 240 200" aria-hidden="true">
      <circle cx="120" cy="108" r="72" className="v-aura" />
      <g className={`hf-group ${spread ? 'is-spread' : 'is-curl'}`} transform="translate(120 126)">
        {/* Wrist & palm */}
        <rect x="-22" y="10" width="44" height="38" rx="14" className="v-shirt" />
        <path d="M-28 2 Q-28 -24 0 -24 Q28 -24 28 2 L24 20 L-24 20 Z" className="v-skin" />
        {/* Articulated fingers fanning out */}
        <g className="hf-f1"><path d="M-26 2 L-54 -20" className="v-finger" /></g>
        <g className="hf-f2"><path d="M-16 -18 L-28 -62" className="v-finger" /></g>
        <g className="hf-f3"><path d="M-2 -22 L-2 -72" className="v-finger" /></g>
        <g className="hf-f4"><path d="M12 -18 L24 -64" className="v-finger" /></g>
        <g className="hf-f5"><path d="M24 -6 L46 -40" className="v-finger" /></g>
      </g>
    </svg>
  )
}

export default function Visual({ type, variant }) {
  switch (type) {
    case 'lily':
      return <Lily />
    case 'eye-far':
      return <EyeFar variant={variant} />
    case 'eye-circles':
      return <EyeCircles />
    case 'eye-blink':
      return <EyeBlink />
    case 'eye-palming':
      return <EyePalming variant={variant} />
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
      return <Lily />
  }
}
