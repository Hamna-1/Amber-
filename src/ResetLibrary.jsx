import { useState } from 'react'
import { CATEGORIES, EXERCISES, durationOf } from './exercises.js'
import CategoryIcon from './CategoryIcon.jsx'
import BackButton from './BackButton.jsx'
import SuggestionCard from './SuggestionCard.jsx'

export default function ResetLibrary({ suggestion, onPick, onBack ,onTypingClick }) {
  const [activeCat, setActiveCat] = useState('all')
  const sug = suggestion && suggestion.urgent ? suggestion : null
  const tabs = [{ id: 'all', name: 'All resets' }, ...CATEGORIES]

  const visibleCategories =
    activeCat === 'all' ? CATEGORIES : CATEGORIES.filter((c) => c.id === activeCat)

  return (
    <section className="library">
      <div className="topbar">
        <BackButton onClick={onBack} label="Home" />
      </div>

      <div className="lib-top-grid">
        <div className="lib-head">
          <h2 className="lib-title">Choose a reset</h2>
          <p className="lib-sub">Pick what your body needs right now.</p>

          <div className="cat-pills" role="tablist" aria-label="Filter resets by category">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={activeCat === t.id}
                className={`cat-pill ${activeCat === t.id ? 'sel' : ''}`}
                onClick={() => setActiveCat(t.id)}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        {sug && <SuggestionCard suggestion={sug} onStart={onPick} />}
      </div>

      <div className="lib-groups">
        {visibleCategories.map((cat) => {
          const items = EXERCISES.filter((e) => e.category === cat.id)
          return (
            <section className="cat-group" key={cat.id}>
              <div className="cat-group-head">
                <h3 className="cat-group-title">{cat.name}</h3>
                <span className="cat-group-count">
                  {items.length} {items.length === 1 ? 'exercise' : 'exercises'}
                </span>
              </div>

              <div className="reset-grid">
                {items.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    className={`rcard ${sug && sug.exercise.id === e.id ? 'is-suggested' : ''}`}
                    onClick={() => onPick(e)}
                  >
                    <div className="rcard-top">
                      <span className="rcard-icon">
                        <CategoryIcon category={e.category} />
                      </span>
                      {sug && sug.exercise.id === e.id && (
                        <span className="rcard-badge">Suggested</span>
                      )}
                    </div>
                    <span className="rcard-name">{e.name}</span>
                    <span className="rcard-blurb">{e.blurb}</span>
                    <span className="rcard-foot">
                      <span className="rcard-dur">{durationOf(e)} sec</span>
                      <span className="rcard-go">Start →</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )
        })}
      </div>
      <section className="cat-group">
  <div className="cat-group-head">
    <h3 className="cat-group-title">Wellbeing</h3>
    <span className="cat-group-count">1 exercise</span>
  </div>

  <div className="reset-grid">
    <button
      type="button"
      className="rcard"
      onClick={onTypingClick}
    >
      <div className="rcard-top">
        <span className="rcard-icon">⌨️</span>
      </div>

      <span className="rcard-name">Typing Rhythm Check</span>
      <span className="rcard-blurb">
        Observe typing rhythm and get gentle break suggestions.
      </span>

      <span className="rcard-foot">
        <span className="rcard-dur">Self check</span>
        <span className="rcard-go">Start →</span>
      </span>
    </button>
  </div>
</section>
    </section>
  )
}
