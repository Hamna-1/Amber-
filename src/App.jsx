import { useState, useEffect, useCallback, useRef } from 'react'
import ResetLibrary from './ResetLibrary.jsx'
import ResetPlayer from './ResetPlayer.jsx'
import SuggestionCard from './SuggestionCard.jsx'
import MigrainePanel from './MigrainePanel.jsx'
import SensoryShield from './SensoryShield.jsx'
import { EXERCISES } from './exercises.js'
import { getSuggestion } from './suggest.js'
import { loadLogs, saveLogs, createLog, hasRecentHeadache, makeDemoLogs } from './logs.js'
import TypingSensing from './TypingSensing.jsx'
import CameraCheck from './CameraCheck.jsx'
import {
  playSoftBell,
  notificationsSupported,
  requestNotificationPermission,
  sendBreakNotification,
} from './companion.js'
import { THEMES, themeVars } from './themes.js'
import './App.css'
import './resets.css'
import './suggest.css'
import './migraine.css'
import './shield.css'

const RADIUS = 88
const RING = 2 * Math.PI * RADIUS
const SHIELD_KEY = 'amber-shield'
const REMINDERS_KEY = 'amber-reminders'
const DEFAULT_SHIELD = { tint: 0, pauseMotion: false, glareGuard: false }
const DEFAULT_REMINDERS = { notifications: false, bell: true }

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    return fallback
  }
}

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
  const [toast, setToast] = useState(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [logs, setLogs] = useState(() => loadLogs())
  const [shield, setShield] = useState(() => loadJson(SHIELD_KEY, DEFAULT_SHIELD))
  const [reminders, setReminders] = useState(() => loadJson(REMINDERS_KEY, DEFAULT_REMINDERS))
  const [notifStatus, setNotifStatus] = useState(() =>
    notificationsSupported() ? Notification.permission : 'unsupported'
  )
  const notifiedMilestones = useRef(new Set())
  const lastTickRef = useRef(Date.now())
  const supported = notificationsSupported()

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
      // storage unavailable
    }
  }

  useEffect(() => {
    saveLogs(logs)
  }, [logs])

  useEffect(() => {
    try {
      localStorage.setItem(SHIELD_KEY, JSON.stringify(shield))
    } catch {
      // storage unavailable
    }
  }, [shield])

  useEffect(() => {
    try {
      localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders))
    } catch {
      // storage unavailable
    }
  }, [reminders])

  useEffect(() => {
    lastTickRef.current = Date.now()
    if (view !== 'home') return
    const id = setInterval(() => {
      const now = Date.now()
      const deltaSec = Math.max(1, Math.round((now - lastTickRef.current) / 1000))
      lastTickRef.current = now
      setActiveSeconds((s) => s + (demoSpeed ? 60 : deltaSec))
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
  const recentHeadache = hasRecentHeadache(logs, 60)

  const suggestion = getSuggestion({
    level,
    activeSeconds,
    hour: new Date().getHours(),
    recentHeadache,
  })

  useEffect(() => {
    const label = level === 'red' ? 'High strain' : level === 'yellow' ? 'Building' : 'Rested'
    document.title = `${score} · ${label} — Amber`
  }, [score, level])

  useEffect(() => {
    if (view !== 'home') return
    const minutes = Math.floor(activeSeconds / 60)
    let milestone = null

    if (level === 'red') milestone = 'red'
    else if (minutes >= 50) milestone = '50m'
    else if (minutes >= 35) milestone = '35m'
    else if (minutes >= 20) milestone = '20m'

    if (!milestone || notifiedMilestones.current.has(milestone)) return
    notifiedMilestones.current.add(milestone)

    if (reminders.bell) playSoftBell()
    setToast({
      title: suggestion.exercise.name,
      body: suggestion.reason,
      exercise: suggestion.exercise,
    })
    if (reminders.notifications && notifStatus === 'granted') {
      sendBreakNotification({
        title: `Amber · Try ${suggestion.exercise.name}`,
        body: suggestion.reason,
        onClick: () => setView('home'),
      })
    }
  }, [activeSeconds, level, view, reminders, notifStatus, suggestion])

  const since = demoSpeed ? null : formatClock(startedAt)

  const pickExercise = (e) => {
    setExercise(e)
    setView('player')
  }

  const finishExercise = useCallback(() => {
    setActiveSeconds(0)
    setStartedAt(new Date())
    notifiedMilestones.current.clear()
    setDoneMsg(`${exercise ? exercise.name : 'Reset'} complete. Your active time has restarted.`)
    setView('home')
  }, [exercise])

  const handleToggleNotifs = async () => {
    if (reminders.notifications) {
      setReminders((r) => ({ ...r, notifications: false }))
      return
    }
    const perm = await requestNotificationPermission()
    setNotifStatus(perm)
    if (perm === 'granted') {
      setReminders((r) => ({ ...r, notifications: true }))
      sendBreakNotification({
        title: 'Amber reminders are on',
        body: 'You will get gentle break prompts even in other tabs.',
      })
    }
  }

  const logMoment = (type) => {
    const entry = createLog({ type, activeSeconds, score, calm })
    setLogs((prev) => [entry, ...prev])
    if (type === 'headache') {
      setDoneMsg('Headache logged. Palming is now suggested for you.')
    } else {
      setDoneMsg('Drained moment logged. Check Insights anytime.')
    }
  }

  const loadDemoData = () => {
    setLogs(makeDemoLogs())
    setDoneMsg('Sample week of logs loaded.')
  }

  const clearLogs = () => {
    setLogs([])
    setDoneMsg('All logs cleared.')
  }

  const exportLogs = () => {
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'amber-logs.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div
      className="app"
      data-calm={calm}
      data-glare={shield.glareGuard}
      data-pause-motion={shield.pauseMotion}
      style={themeVars(themeKey, level, calm)}
    >
      <div
        className="tint-overlay"
        aria-hidden="true"
        style={{ opacity: shield.tint / 100 }}
      />

     <header className="site-header">
  <div className="brand">
    <div className="brand-logo">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="amberGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffe7a0" />
            <stop offset="100%" stopColor="#f4a83d" />
          </linearGradient>
        </defs>

        <path
          d="M7 32 Q32 7 57 32 Q32 57 7 32Z"
          fill="none"
          stroke="url(#amberGold)"
          strokeWidth="4"
        />

        <circle cx="32" cy="32" r="11" fill="url(#amberGold)" />

        <path
          d="M39 47 Q53 43 57 30 Q43 34 39 47Z"
          fill="#a8c979"
        />
      </svg>
    </div>

    <div className="brand-text">
      <h1 className="logo">Amber</h1>
      <p className="tagline">
        Warm, adaptive protection before fatigue hits.
      </p>
    </div>
  </div>
</header>
      {view === 'library' && (
  <ResetLibrary
    suggestion={suggestion}
    onPick={pickExercise}
    onBack={() => setView('home')}
    onTypingClick={() => setView('typing')}
  />
)}


      {view === 'insights' && (
        <MigrainePanel
          logs={logs}
          onLog={logMoment}
          onLoadDemo={loadDemoData}
          onClear={clearLogs}
          onExport={exportLogs}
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
{view === 'typing' && (
  <TypingSensing onBack={() => setView('library')} />
)}
{view === 'camera' && (
  <CameraCheck onBack={() => setView('home')} />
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
              <div className="headache-feature-card">
  <div className="headache-feature-content">
    <span className="headache-feature-label">GENTLE RESET</span>
    <h2>Headache Relief</h2>
    <p>A calming reset for tired eyes, tense shoulders, and screen fatigue.</p>

    <button
      type="button"
      className="headache-feature-btn"
      onClick={() => {
        const headacheExercise = EXERCISES.find(
          e => e.id === 'headache-relief'
        )
        if (headacheExercise) pickExercise(headacheExercise)
      }}
    >
      Start Headache Relief →
    </button>
  </div>

  <div className="headache-feature-orb">
    <span className="headache-feature-glow" />
    <span className="headache-feature-core" />
  </div>
</div>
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
              <button
  type="button"
  className="browse-btn"
  onClick={() => setView('camera')}
>
  <span className="browse-text">
    <span className="browse-title">Camera Check</span>
    <span className="browse-sub">
      Open camera and check your screen posture
    </span>
  </span>
  <span>📷</span>
</button>

              <section className="quick-log-card">
                <div className="ql-head">
                  <p className="ql-title">Quick check-in</p>
                  <button
                    type="button"
                    className="ql-link"
                    onClick={() => setView('insights')}
                  >
                    View insights{logs.length > 0 ? ` (${logs.length})` : ''} →
                  </button>
                </div>
                <div className="quick-log-row">
                  <button
                    type="button"
                    className="log-btn log-headache"
                    onClick={() => logMoment('headache')}
                  >
                    <span className="log-dot" aria-hidden="true" />
                    <span>I have a headache</span>
                  </button>
                  <button
                    type="button"
                    className="log-btn log-drained"
                    onClick={() => logMoment('drained')}
                  >
                    <span className="log-dot" aria-hidden="true" />
                    <span>I feel drained</span>
                  </button>
                </div>
              </section>

              <SensoryShield
                shield={shield}
                onChange={setShield}
                lateHours={lateBonus > 0}
                level={level}
              />

              <section className="quick-test-bar">
                <span className="quick-test-label">Preview alerts</span>
                <div className="quick-test-btns">
                  <button type="button" className="data-btn" onClick={playSoftBell}>
                    Test bell
                  </button>
                  {supported && (
  <button
    type="button"
    className="data-btn"
    onClick={async () => {
      let permission = notifStatus

      if (permission !== 'granted') {
        permission = await requestNotificationPermission()
        setNotifStatus(permission)
      }

      if (permission === 'granted') {
        sendBreakNotification({
          title: `Amber · Try ${suggestion.exercise.name}`,
          body: suggestion.reason,
        })
      } else {
        setDoneMsg(
          permission === 'denied'
            ? 'Notifications blocked. Allow them in browser settings.'
            : 'Notification permission was not granted.'
        )
      }
    }}
  >
    {notifStatus === 'granted' ? 'Test pop-up' : 'Enable & test pop-up'}
  </button>
)}
                  
                    
                </div>
              </section>

              <section className="settings">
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

              {/* Collapsible folder for one-time settings */}
              <section className="settings-folder">
                <button
                  type="button"
                  className="settings-folder-btn"
                  aria-expanded={settingsOpen}
                  onClick={() => setSettingsOpen((o) => !o)}
                >
                  <span className="settings-folder-left">
                    <span className="settings-folder-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" />
                      </svg>
                    </span>
                    <span>
                      <p className="settings-folder-title">Settings</p>
                      <p className="settings-folder-sub">
                        Background reminders, glare guard, motion & theme
                      </p>
                    </span>
                  </span>
                  <svg
                    className={`settings-folder-chevron ${settingsOpen ? 'open' : ''}`}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M6 9 L12 15 L18 9" />
                  </svg>
                </button>

                {settingsOpen && (
                  <div className="settings-folder-body">
                    <p className="settings-group-label">Background reminders</p>
                    <Toggle
                      label="Desktop pop-ups"
                      hint={
                        !supported
                          ? 'Not supported in this browser'
                          : notifStatus === 'denied'
                            ? 'Blocked in browser settings'
                            : 'Reminds you at 20, 35, 50 min and high strain'
                      }
                      on={reminders.notifications && notifStatus === 'granted'}
                      disabled={!supported || notifStatus === 'denied'}
                      onChange={handleToggleNotifs}
                    />
                    <Toggle
                      label="Soft bell chime"
                      hint="Plays a gentle tone when a break is due"
                      on={reminders.bell}
                      onChange={() => setReminders((r) => ({ ...r, bell: !r.bell }))}
                    />

                    <p className="settings-group-label">Sensory comfort</p>
                    <Toggle
                      label="Pause animations"
                      hint="Stops pulsing, drifting, and motion across Amber"
                      on={shield.pauseMotion}
                      onChange={() =>
                        setShield((s) => ({ ...s, pauseMotion: !s.pauseMotion }))
                      }
                    />
                    <Toggle
                      label="Glare guard"
                      hint="Softens brightness and flags late-night glare"
                      on={shield.glareGuard}
                      onChange={() =>
                        setShield((s) => ({ ...s, glareGuard: !s.glareGuard }))
                      }
                    />

                    <p className="settings-group-label">Appearance</p>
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

                    <p className="os-tip">
                      For system-wide screen tinting across other apps, pair Amber with{' '}
                      <strong>Windows Night light</strong> (Win + A).
                    </p>
                  </div>
                )}
              </section>
            </section>
          </div>
        </main>
      )}

      <footer className="site-footer">
        Amber supports wellbeing and does not diagnose or treat any condition. Everything runs on your device and nothing is uploaded.
      </footer>

      {toast && (
        <div className="amber-toast" role="status" aria-live="polite">
          <span className="toast-orb" aria-hidden="true" />
          <div className="toast-copy">
            <p className="toast-title">{toast.title}</p>
            <p className="toast-body">{toast.body}</p>
          </div>
          <div className="toast-actions">
            <button
              type="button"
              className="toast-go"
              onClick={() => {
                pickExercise(toast.exercise)
                setToast(null)
              }}
            >
              Start →
            </button>
            <button type="button" className="toast-dismiss" onClick={() => setToast(null)}>
              Later
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
