import { useState } from 'react'
import { CATEGORIES, EXERCISES, durationOf } from './exercises.js'

function Icon({ category }) {
  const p = {
    viewBox: '0 0 40 40',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  switch (category) {
    case 'breathing':
      return (
        <svg {...p}>
          <path d="M20 33 C12 26 12 14 20 6 C28 14 28 26 20 33 Z" />
          <path d="M20 33 C9 30 5 19 8 12 C14 15 18 23 20 33 Z" />
          <path d="M20 33 C31 30 35 19 32 12 C26 15 22 23 20 33 Z" />
        </svg>
      )
    case 'eyes':
      return (
        <svg {...p}>
          <path d="M4 20 Q20 6 36 20 Q20 34 4 20 Z" />
          <circle cx="20" cy="20" r="5" />
        </svg>
      )
    case 'neck':
      return (
        <svg {...p}>
          <circle cx="20" cy="12" r="6" />
          <path d="M7 35 Q7 22 20 22 Q33 22 33 35" />
        </svg>
      )
    case 'back':
      return (
        <svg {...p}>
          <path d="M18 5 Q26 12 21 20 Q16 28 22 35" />
          <circle cx="18" cy="8" r="2.4" fill="currentColor" stroke="none" />
          <circle cx="23" cy="15" r="2.4" fill="currentColor" stroke="none" />
          <circle cx="19" cy="23" r="2.4" fill="currentColor" stroke="none" />
          <circle cx="20" cy="31" r="2.4" fill="currentColor" stroke="none" />
        </svg>
      )
    default:
      return (
        <svg {...p}>
          <path d="M11 21 V11 M17 19 V7 M23 19 V8 M29 21 V12" />
          <path d="M11 21 Q11 35 21 35 Q31 35 31 25 L35 19" />
        </svg>
      )
  }
}

export default function ResetLibrary({ onPick, onBack }) {
  const [cat, setCat] = useState('all')
  const tabs = [{ id: 'all', name: 'All' }, ...CATEGORIES]
  const list = cat === 'all' ? EXERCISES : EXERCISES.filter((e) => e.category === cat)

  return (
    <section className="library">
      <div className="lib-head">
        <h2 className="lib-title">Choose a reset</h2>
        <p className="lib-sub">Pick what your body needs right now.</p>
      </div>

      <div className="tabs" role="tablist" aria-label="Reset categories">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={cat === t.id}
            className={`tab ${cat === t.id ? 'sel' : ''}`}
            onClick={() => setCat(t.id)}
          >
            {t.name}
          </button>
        ))}
      </div>

      <div className="tiles">
        {list.map((e) => (
          <button key={e.id} type="button" className="tile" onClick={() => onPick(e)}>
            <span className="tile-icon">
              <Icon category={e.category} />
            </span>
            <span className="tile-name">{e.name}</span>
            <span className="tile-blurb">{e.blurb}</span>
            <span className="tile-dur">{durationOf(e)} sec</span>
          </button>
        ))}
      </div>

      <div className="lib-back">
        <button type="button" className="quiet" onClick={onBack}>Back</button>
      </div>
    </section>
  )
}