import BackButton from './BackButton.jsx'
import { computeInsights, formatHour } from './logs.js'

function formatLogTime(iso) {
  const d = new Date(iso)
  return d.toLocaleString([], {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

export default function MigrainePanel({
  logs,
  onLog,
  onLoadDemo,
  onClear,
  onExport,
  onBack,
}) {
  const insights = computeInsights(logs)

  return (
    <section className="insights-view">
      <div className="topbar">
        <BackButton onClick={onBack} label="Home" />
        {insights.hasDemo && <span className="demo-pill">Sample data loaded</span>}
      </div>

      <div className="insights-head">
        <div>
          <h2 className="lib-title">Trigger insights</h2>
          <p className="lib-sub">
            Private pattern tracking stored only on this device.
          </p>
        </div>

        <div className="quick-log-row">
          <button
            type="button"
            className="log-btn log-headache"
            onClick={() => onLog('headache')}
          >
            <span className="log-dot" aria-hidden="true" />
            <span>I have a headache</span>
          </button>
          <button
            type="button"
            className="log-btn log-drained"
            onClick={() => onLog('drained')}
          >
            <span className="log-dot" aria-hidden="true" />
            <span>I feel drained</span>
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Headaches</span>
          <span className="stat-value">{insights.headaches}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Drained</span>
          <span className="stat-value">{insights.drained}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Avg session</span>
          <span className="stat-value">
            {insights.headaches > 0 ? `${insights.avgHeadacheMinutes}m` : '—'}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Peak hour</span>
          <span className="stat-value">{insights.peakHour}</span>
        </div>
      </div>

      <div className="insights-grid">
        <section className="insight-card">
          <div className="card-head-row">
            <h3 className="card-title">Logs by hour of day</h3>
            <div className="chart-legend">
              <span><i className="leg-dot headache" />Headache</span>
              <span><i className="leg-dot drained" />Drained</span>
            </div>
          </div>

          <div className="hour-chart" role="img" aria-label="Bar chart of logged headaches and drained moments by hour of day">
            {insights.buckets.map((b) => {
              const hPct = b.headache > 0 ? (b.headache / insights.maxBucket) * 100 : 0
              const dPct = b.drained > 0 ? (b.drained / insights.maxBucket) * 100 : 0
              const showLabel = b.hour % 4 === 0
              return (
                <div
                  className="hour-col"
                  key={b.hour}
                  title={`${formatHour(b.hour)}: ${b.headache} headache, ${b.drained} drained`}
                >
                  <div className="bar-stack">
                    {b.headache > 0 && (
                      <span className="bar-seg headache" style={{ height: `${hPct}%` }} />
                    )}
                    {b.drained > 0 && (
                      <span className="bar-seg drained" style={{ height: `${dPct}%` }} />
                    )}
                  </div>
                  <span className="hour-lbl">{showLabel ? formatHour(b.hour).replace(' ', '') : ''}</span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="insight-card">
          <h3 className="card-title">What Amber noticed</h3>
          <ul className="insight-list">
            {insights.sentences.map((text, i) => (
              <li key={i}>{text}</li>
            ))}
          </ul>

          <div className="data-actions">
            <button type="button" className="data-btn primary-soft" onClick={onLoadDemo}>
              Load demo data
            </button>
            <button
              type="button"
              className="data-btn"
              onClick={onExport}
              disabled={logs.length === 0}
            >
              Export JSON
            </button>
            <button
              type="button"
              className="data-btn danger"
              onClick={onClear}
              disabled={logs.length === 0}
            >
              Clear data
            </button>
          </div>
        </section>
      </div>

      {logs.length > 0 && (
        <section className="insight-card recent-card">
          <h3 className="card-title">Recent check-ins</h3>
          <div className="log-list">
            {logs.slice(0, 8).map((entry) => (
              <div className="log-item" key={entry.id}>
                <span className={`log-type ${entry.type}`}>
                  {entry.type === 'headache' ? 'Headache' : 'Drained'}
                </span>
                <span className="log-meta">
                  {entry.activeMinutes} min active · Score {entry.score}
                  {entry.calm ? ' · Calm Mode' : ''}
                </span>
                <span className="log-time">{formatLogTime(entry.timestamp)}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </section>
  )
}
