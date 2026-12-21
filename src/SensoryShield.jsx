export default function SensoryShield({ shield, onChange, lateHours, level }) {
  const showGlareWarning =
    shield.glareGuard &&
    shield.tint < 20 &&
    (lateHours || level === 'yellow' || level === 'red')

  return (
    <section className="shield-card">
      <div className="shield-head">
        <div>
          <p className="shield-title">Sensory Shield</p>
          <p className="shield-sub">Tune screen warmth, glare, and motion to your comfort.</p>
        </div>
        {(shield.tint > 0 || shield.pauseMotion || shield.glareGuard) && (
          <span className="shield-active-pill">Active</span>
        )}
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

      <div className="shield-control">
        <div className="shield-label-row">
          <label htmlFor="tint-range" className="row-title">Warm tint strength</label>
          <span className="shield-value">{shield.tint}%</span>
        </div>
        <input
          id="tint-range"
          type="range"
          min="0"
          max="65"
          step="5"
          value={shield.tint}
          className="shield-slider"
          onChange={(e) => onChange({ ...shield, tint: Number(e.target.value) })}
        />
      </div>

      <div className="row">
        <div>
          <p className="row-title">Pause animations</p>
          <p className="row-hint">Stops pulsing, drifting, and motion across Amber</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={shield.pauseMotion}
          aria-label="Pause animations"
          className={`switch ${shield.pauseMotion ? 'on' : ''}`}
          onClick={() => onChange({ ...shield, pauseMotion: !shield.pauseMotion })}
        >
          <span />
        </button>
      </div>

      <div className="row">
        <div>
          <p className="row-title">Glare guard</p>
          <p className="row-hint">Softens brightness and flags late-night glare</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={shield.glareGuard}
          aria-label="Glare guard"
          className={`switch ${shield.glareGuard ? 'on' : ''}`}
          onClick={() => onChange({ ...shield, glareGuard: !shield.glareGuard })}
        >
          <span />
        </button>
      </div>
    </section>
  )
}
