import { useState, useRef } from 'react'
import BackButton from './BackButton.jsx'

const BASELINE_KEY = 'amber-typing-baseline'
const MIN_BASELINE_KEYS = 15
const MAX_ACTIVE_GAP_MS = 4000 // Ignore pauses > 4s (thinking / reading / multitasking)

function loadBaseline() {
  try {
    const raw = localStorage.getItem(BASELINE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveBaseline(data) {
  try {
    localStorage.setItem(BASELINE_KEY, JSON.stringify(data))
  } catch {
    // storage unavailable
  }
}

function getStats(intervals) {
  if (intervals.length < 4) return null
  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length
  const variance =
    intervals.reduce((sum, x) => sum + (x - mean) ** 2, 0) / intervals.length
  const sd = Math.sqrt(variance)
  const cv = mean > 0 ? sd / mean : 0
  return { mean, sd, cv }
}

export default function TypingSensing({ onBack }) {
  const [text, setText] = useState('')
  const [baseline, setBaseline] = useState(() => loadBaseline())
  const [metrics, setMetrics] = useState({
    keys: 0,
    activeKeys: 0,
    backspaces: 0,
    ignoredPauses: 0,
    recentCv: 0,
    correctionRate: 0,
    baselineSamples: 0,
  })

  const lastKeyRef = useRef(0)
  const allIntervalsRef = useRef([])
  const recentIntervalsRef = useRef([])
  const keysRef = useRef(0)
  const backspacesRef = useRef(0)
  const ignoredPausesRef = useRef(0)

  function handleTyping(e) {
    const now = Date.now()
    const inputType = e.nativeEvent?.inputType || ''
    const isBackspace = inputType === 'deleteContentBackward'
    const gap = lastKeyRef.current ? now - lastKeyRef.current : 0
    lastKeyRef.current = now

    keysRef.current += 1
    if (isBackspace) backspacesRef.current += 1

    if (gap > MAX_ACTIVE_GAP_MS) {
      ignoredPausesRef.current += 1
    } else if (gap > 35 && !isBackspace) {
      allIntervalsRef.current.push(gap)
      recentIntervalsRef.current = [...recentIntervalsRef.current.slice(-23), gap]
    }

    let activeBaseline = baseline
    if (!activeBaseline && allIntervalsRef.current.length >= MIN_BASELINE_KEYS) {
      const calc = getStats(allIntervalsRef.current.slice(0, MIN_BASELINE_KEYS))
      if (calc) {
        activeBaseline = { mean: Math.round(calc.mean), cv: Number(calc.cv.toFixed(3)) }
        setBaseline(activeBaseline)
        saveBaseline(activeBaseline)
      }
    }

    const recentStats = getStats(recentIntervalsRef.current)
    const correctionRate =
      keysRef.current > 0
        ? Math.round((backspacesRef.current / keysRef.current) * 100)
        : 0

    setMetrics({
      keys: keysRef.current,
      activeKeys: allIntervalsRef.current.length,
      backspaces: backspacesRef.current,
      ignoredPauses: ignoredPausesRef.current,
      recentCv: recentStats ? recentStats.cv : 0,
      correctionRate,
      baselineSamples: Math.min(allIntervalsRef.current.length, MIN_BASELINE_KEYS),
    })

    setText(e.target.value)
  }

  function resetSession() {
    setText('')
    lastKeyRef.current = 0
    allIntervalsRef.current = []
    recentIntervalsRef.current = []
    keysRef.current = 0
    backspacesRef.current = 0
    ignoredPausesRef.current = 0
    setMetrics({
      keys: 0,
      activeKeys: 0,
      backspaces: 0,
      ignoredPauses: 0,
      recentCv: 0,
      correctionRate: 0,
      baselineSamples: 0,
    })
  }

  function recalibrate() {
    try {
      localStorage.removeItem(BASELINE_KEY)
    } catch {
      // storage unavailable
    }
    setBaseline(null)
    resetSession()
  }

  let signal = {
    label: 'Calibrating',
    color: 'var(--ink)',
  }

  if (baseline) {
    const jitterRatio = baseline.cv > 0 ? metrics.recentCv / baseline.cv : 1
    const highCorrections = metrics.keys >= 15 && metrics.correctionRate >= 18
    const highJitter = metrics.activeKeys >= 10 && jitterRatio >= 1.45
    const mildJitter = metrics.activeKeys >= 10 && jitterRatio >= 1.2

    if (highJitter && highCorrections) {
      signal = { label: 'Fatigue cues', color: '#b84a2a' }
    } else if (highCorrections) {
      signal = { label: 'Frequent edits', color: '#b86b17' }
    } else if (highJitter || mildJitter) {
      signal = { label: 'Slightly rushed', color: '#b86b17' }
    } else {
      signal = { label: 'Steady pace', color: 'var(--accent)' }
    }
  }

  const cardStyle = {
    padding: '12px 14px',
    borderRadius: '14px',
    border: '1px solid var(--line, rgba(0,0,0,0.1))',
    background: 'color-mix(in srgb, var(--panel, #fff) 65%, transparent)',
    color: 'var(--ink)',
  }

  return (
    <section
      className="typing-sensing"
      style={{
        background: 'var(--panel)',
        color: 'var(--ink)',
        border: '1px solid var(--line, rgba(0,0,0,0.08))',
        borderRadius: '24px',
        padding: '28px 34px',
        width: 'min(960px, 94vw)',
        maxWidth: '960px',
        boxSizing: 'border-box',
        margin: '0 auto 28px',
        boxShadow: '0 8px 28px rgba(0,0,0,0.06)',
      }}
    >
      <div className="topbar" style={{ marginBottom: '16px' }}>
        <BackButton onClick={onBack} label="Home" />
      </div>

      <h2 style={{ margin: '0 0 6px', color: 'var(--ink)' }}>Pocket Note</h2>

      <p style={{ margin: '0 0 16px', color: 'var(--ink)', opacity: 0.78 }}>
        Jot down a quick thought. Amber tracks your rhythm against your own
        pace—ignoring thinking pauses.
      </p>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          marginBottom: '12px',
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            fontSize: '0.84rem',
            fontWeight: 600,
            color: signal.color,
            padding: '5px 12px',
            borderRadius: '999px',
            border: '1px solid var(--line, rgba(0,0,0,0.12))',
            background: 'color-mix(in srgb, var(--panel, #fff) 70%, transparent)',
          }}
        >
          ● {signal.label}
        </span>

        <span style={{ fontSize: '0.8rem', opacity: 0.72, color: 'var(--ink)' }}>
          0 words stored · timing intervals only
        </span>
      </div>

      <textarea
        value={text}
        onChange={handleTyping}
        placeholder="Dump what's on your mind, list your next 2 tasks, or jot a quick note..."
        rows={6}
        style={{
          width: '100%',
          boxSizing: 'border-box',
          background: 'color-mix(in srgb, var(--bg, #fff) 45%, var(--panel, #fff))',
          color: 'var(--ink)',
          border: '1px solid var(--line, rgba(0,0,0,0.14))',
          borderRadius: '14px',
          padding: '14px 16px',
          fontFamily: 'inherit',
          fontSize: '0.98rem',
          lineHeight: 1.55,
          resize: 'vertical',
        }}
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '12px',
          marginTop: '14px',
        }}
      >
        <div style={cardStyle}>
          <div style={{ fontSize: '0.76rem', opacity: 0.7 }}>Personal baseline</div>
          <div style={{ fontSize: '1.05rem', fontWeight: 600 }}>
            {baseline ? `${baseline.mean} ms/key` : `${metrics.baselineSamples}/${MIN_BASELINE_KEYS}`}
          </div>
        </div>

        <div style={cardStyle}>
          <div style={{ fontSize: '0.76rem', opacity: 0.7 }}>Rhythm jitter</div>
          <div style={{ fontSize: '1.05rem', fontWeight: 600 }}>
            {metrics.activeKeys >= 4 ? `${Math.round(metrics.recentCv * 100)}%` : '—'}
          </div>
        </div>

        <div style={cardStyle}>
          <div style={{ fontSize: '0.76rem', opacity: 0.7 }}>Corrections</div>
          <div style={{ fontSize: '1.05rem', fontWeight: 600 }}>
            {metrics.correctionRate}%
          </div>
        </div>

        <div style={cardStyle}>
          <div style={{ fontSize: '0.76rem', opacity: 0.7 }}>Thinking pauses</div>
          <div style={{ fontSize: '1.05rem', fontWeight: 600 }}>
            {metrics.ignoredPauses} ignored
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginTop: '14px', flexWrap: 'wrap' }}>
        <button type="button" className="data-btn" onClick={resetSession}>
          Clear note
        </button>
        {baseline && (
          <button type="button" className="data-btn" onClick={recalibrate}>
            Recalibrate baseline
          </button>
        )}
      </div>

      <small style={{ display: 'block', marginTop: '14px', opacity: 0.72, color: 'var(--ink)' }}>
        Private by design: your note text is never saved or uploaded—only anonymous
        baseline timing stays in this browser. Wellbeing cue only, not a diagnosis.
      </small>
    </section>
  )
}
