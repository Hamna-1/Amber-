export default function SensoryShield({ shield, onChange, lateHours, level }) {
  const showGlareWarning =
    shield.glareGuard &&
    shield.tint < 20 &&
    (lateHours || level === 'yellow' || level === 'red')

  return (
    <section className="shield-card">
      <div className="shield-head">
        <div>
          <p className="shield-title">Warm tint</p>
          <p className="shield-sub">Softens harsh white light across Amber.</p>
        </div>
        <span className="shield-value">{shield.tint}%</span>
      </div>

      {showGlareWarning && (
        <div className="glare-banner" role="status">
          <span>
            {lateHours
              ? 'High glare risk after 10 PM. Raise the warm tint slightly.'
              : 'Strain is rising. A light warm tint can soften screen glare.'}
          </span>
          <button
            type="button"
            className="glare-fix-btn"
            onClick={() => onChange({ ...shield, tint: 25 })}
          >
            Set 25%
          </button>
        </div>
      )}

      <input
        id="tint-range"
        type="range"
        min="0"
        max="65"
        step="5"
        value={shield.tint}
        aria-label="Warm tint strength"
        className="shield-slider"
        onChange={(e) => onChange({ ...shield, tint: Number(e.target.value) })}
      />
    </section>
  )
}
