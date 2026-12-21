import CategoryIcon from './CategoryIcon.jsx'
import { durationOf } from './exercises.js'

export default function SuggestionCard({ suggestion, onStart }) {
  const { exercise, reason, urgent } = suggestion
  return (
    <section className="suggest">
      <div className="suggest-top">
        <span className="suggest-icon">
          <CategoryIcon category={exercise.category} />
        </span>
        <span className="suggest-flag">{urgent ? 'Suggested for you' : 'A calm minute'}</span>
        <span className="suggest-dur">{durationOf(exercise)} sec</span>
      </div>
      <p className="suggest-title">{exercise.name}</p>
      <p className="suggest-why">{reason}</p>
      <button type="button" className="primary suggest-go" onClick={() => onStart(exercise)}>
        <span>Start {exercise.name.toLowerCase()}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12 H19 M13 6 L19 12 L13 18" />
        </svg>
      </button>
    </section>
  )
}