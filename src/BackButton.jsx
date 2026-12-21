export default function BackButton({ onClick, label }) {
  return (
    <button type="button" className="back-btn" onClick={onClick} aria-label={`Back to ${label}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M15 5 L8 12 L15 19" />
      </svg>
      <span>{label}</span>
    </button>
  )
}