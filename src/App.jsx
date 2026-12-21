import { useState, useEffect, useCallback } from 'react'
import ResetLibrary from './ResetLibrary.jsx'
import ResetPlayer from './ResetPlayer.jsx'
import SuggestionCard from './SuggestionCard.jsx'
import { EXERCISES } from './exercises.js'
import { getSuggestion } from './suggest.js'
import { THEMES, themeVars } from './themes.js'
import './App.css'
import './resets.css'
import './suggest.css'

const RADIUS = 88
const RING = 2 * Math.PI * RADIUS

const LEVELS = {
  green: { label: 'Rested', msg: "You're in a good rhythm. Keep it steady." },
  yellow: { label: 'Strain building', msg: 'A one-minute reset now will help.' },
  red: { label: 'High strain', msg: 'Calm Mode is on. Take a break when you can.' },
}

function getStrain(activeSeconds) {
  const hour = new Date().getHours()
  const lateBonus = hour >= 22 || hour < 5 ? 15 : 0
  const effectiveMinutes = activeSeconds / 60 + lateBonus
  const score = Math.min(100, Math.round((effectiveMinutes / 90) * 100))
  const level = score < 40 ? 'green' : score < 70 ? 'yellow' : 'red'
  return { score, level, lateBonus }
}

function formatActive(total) {
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  if (h > 0) return `${h} hr ${String(m).padStart(2, '0')} min`
  if (m > 0) return `${m} min ${String(s).padStart(2, '0')} sec`
  return `${s} sec`
}

function formatClock(date) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })
}

function Toggle({ label, hint, on, onChange, disabled }) {
  return (
    <div className="row">
      <div>
        <p className="row-title">{label}</p>
        <p className="row-hint">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        className={`switch ${on ? 'on' : ''}`}
        onClick={onChange}
        disabled={disabled}
      >
        <span />
      </button>
    </div>
  )
}

export default function App() {
  const [activeSeconds, setActiveSeconds] = useState(0)
  const [startedAt, setStartedAt] = useState(() => new Date())
  const [demoSpeed, setDemoSpeed] = useState(false)
  const [manualCalm, setManualCalm] = useState(false)
  const [view, setView] = useState('home')
  const [exercise, setExercise] = useState(null)
  const [doneMsg, setDoneMsg] = useState('')
  const [themeKey, setThemeKey] = useState(() => {
    try {
      const saved = localStorage.getItem('amber-theme')
      return saved && THEMES[saved] ? saved : 'honey'
    } catch {
      return 'honey'
    }
  })

  const chooseTheme = (key) => {
    setThemeKey(key)
    try {
      localStorage.setItem('amber-theme', key)
    } catch {
      // storage unavailable: the theme still changes for this visit
    }
  }

  useEffect(() => {
    if (view !== 'home') return
    const id = setInterval(() => {
      setActiveSeconds((s) => s + (demoSpeed ? 60 : 1))
    }, 1000)
    return () => clearInterval(id)
  }, [demoSpeed, view])

  useEffect(() => {
    if (!doneMsg) return
    const id = setTimeout(() => setDoneMsg(''), 6000)
    return () => clearTimeout(id)
  }, [doneMsg])

  const { score, level, lateBonus } = getStrain(activeSeconds)
  const calm = manualCalm || level === 'red'
  const suggestion = getSuggestion({
    level,
    activeSeconds,
    hour: new Date().getHours(),
  })

  // Hide only while Demo speed is actively running so it comes right back when turned off
  const since = demoSpeed ? null : formatClock(startedAt)

  const pickExercise = (e) => {
    setExercise(e)
    setView('player')
  }

  const finishExercise = useCallback(() => {
    setActiveSeconds(0)
    setStartedAt(new Date())
    setDoneMsg(`${exercise ? exercise.name : 'Reset'} complete. Your active time has restarted.`)
    setView('home')
  }, [exercise])

  return (
    <div className="app" data-calm={calm} style={themeVars(themeKey, level, calm)}>
      <header className="site-header">
        <div className="brand">
          <h1 className="logo">Amber</h1>
          <p className="tagline">Warm, adaptive protection before fatigue hits.</p>
        </div>
      </header>

      {view === 'library' && (
        <ResetLibrary
          suggestion={suggestion}
          onPick={pickExercise}
          onBack={() => setView('home')}
        />
      )}

      {view === 'player' && exercise && (
        <ResetPlayer
          exercise={exercise}
          onDone={finishExercise}
          onStop={() => setView('library')}
        />
      )}

      {view === 'home' && (
        <main className="home-shell">
          <div className="home-grid">
            <section className="hero-panel">
              <div className="orb">
                <div className="glow" />
                <div className="disc" />
                <svg viewBox="0 0 200 200" aria-hidden="true">
                  <circle className="track" cx="100" cy="100" r={RADIUS} />
                  <circle
                    className="arc"
                    cx="100"
                    cy="100"
                    r={RADIUS}
                    strokeDasharray={RING}
                    strokeDashoffset={RING * (1 - score / 100)}
                  />
                </svg>
                <div className="readout">
                  <span className="score">{score}</span>
                  <span className="state">{LEVELS[level].label}</span>
                </div>
              </div>

              <p className="msg" aria-live="polite">{LEVELS[level].msg}</p>
              <p className="time">Active for {formatActive(activeSeconds)}</p>
              {since && <p className="since">Since {since}</p>}
              {lateBonus > 0 && <p className="note">Late hours are adding extra strain.</p>}
              {doneMsg && <p className="note done">{doneMsg}</p>}
            </section>

            <section className="action-panel">
              <SuggestionCard
                key={suggestion.exercise.id}
                suggestion={suggestion}
                onStart={pickExercise}
              />

              <button type="button" className="browse-btn" onClick={() => setView('library')}>
                <span className="browse-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="4" y="4" width="6.5" height="6.5" rx="1.8" />
                    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" />
                    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" />
                    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" />
                  </svg>
                </span>
                <span className="browse-text">
                  <span className="browse-title">Browse all resets</span>
                  <span className="browse-sub">
                    {EXERCISES.length} guided exercises for eyes, neck, back and hands
                  </span>
                </span>
                <svg className="browse-chevron" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 6 L15 12 L9 18" />
                </svg>
              </button>

              <section className="settings">
                <div className="row">
                  <div>
                    <p className="row-title">Theme</p>
                    <p className="row-hint">{THEMES[themeKey].name}</p>
                  </div>
                  <div className="swatches" role="radiogroup" aria-label="Theme">
                    {Object.entries(THEMES).map(([key, t]) => (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={key === themeKey}
                        aria-label={t.name}
                        title={t.name}
                        className={`swatch ${key === themeKey ? 'sel' : ''}`}
                        style={{
                          background: `linear-gradient(135deg, ${t.green.bg2} 0 34%, ${t.yellow.bg2} 34% 67%, ${t.red.bg2} 67%)`,
                        }}
                        onClick={() => chooseTheme(key)}
                      />
                    ))}
                  </div>
                </div>
                <Toggle
                  label="Calm Mode"
                  hint={level === 'red' ? 'Always on at high strain' : 'Warms and dims the screen'}
                  on={calm}
                  disabled={level === 'red'}
                  onChange={() => setManualCalm(!manualCalm)}
                />
                <Toggle
                  label="Demo speed"
                  hint="Runs time 60 times faster for presentations"
                  on={demoSpeed}
                  onChange={() => setDemoSpeed(!demoSpeed)}
                />
              </section>
            </section>
          </div>
        </main>
      )}

      <footer className="site-footer">
        Amber supports wellbeing and does not diagnose or treat any condition. Everything runs on your device and nothing is uploaded.
      </footer>
    </div>
  )
}
