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
  const [selectedLogs, setSelectedLogs] = useState({ headache: null, drained: null })
  const [shield, setShield] = useState(() => loadJson(SHIELD_KEY, DEFAULT_SHIELD))
  const [reminders, setReminders] = useState(() => loadJson(REMINDERS_KEY, DEFAULT_REMINDERS))
  const [notifStatus, setNotifStatus] = useState(() =>
    notificationsSupported() ? Notification.permission : 'unsupported'
  )
  const notifiedMilestones = useRef(new Set())
  const lastTickRef = useRef(Date.now())
  const settingsRef = useRef(null)
  const suggestionRef = useRef(null)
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
    if (!settingsOpen) return
    const onOutside = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false)
      }
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setSettingsOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      document.removeEventListener('keydown', onKey)
    }
  }, [settingsOpen])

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
  const recentDrained = Boolean(selectedLogs.drained)

  const suggestion = getSuggestion({
    level,
    activeSeconds,
    hour: new Date().getHours(),
    recentHeadache,
    recentDrained,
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
    const existing = selectedLogs[type]
    if (existing) {
      setLogs((prev) => prev.filter((item) => item !== existing))
      setSelectedLogs({ headache: null, drained: null })
      setDoneMsg('')
      return
    }

    const otherType = type === 'headache' ? 'drained' : 'headache'
    const otherExisting = selectedLogs[otherType]
    const entry = createLog({ type, activeSeconds, score, calm })

    setLogs((prev) => [
      entry,
      ...(otherExisting ? prev.filter((item) => item !== otherExisting) : prev),
    ])
    setSelectedLogs({ headache: null, drained: null, [type]: entry })

    if (type === 'headache') {
      setDoneMsg('Headache logged. Temple massage is now suggested for you.')
    } else {
      setDoneMsg('Drained moment logged.')
    }

    // Smoothly scroll up to show the updated suggestion card
    requestAnimationFrame(() => {
      suggestionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }

  const loadDemoData = () => {
    setLogs(makeDemoLogs())
    setSelectedLogs({ headache: null, drained: null })
    setDoneMsg('Sample week of logs loaded.')
  }

  const clearLogs = () => {
    setLogs([])
    setSelectedLogs({ headache: null, drained: null })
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

  const brandLockup = (
    <div className="brand">
      <div className="brand-logo">
        <svg
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="brand-logo-svg"
        >
          <defs>
            <radialGradient id="amberHalo" cx="52%" cy="40%" r="36%">
              <stop offset="0%" stopColor="#ffd885" stopOpacity="0.55" />
              <stop offset="60%" stopColor="#f4a83d" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#f4a83d" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="crystalMain" x1="42" y1="18" x2="76" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff0bd" />
              <stop offset="45%" stopColor="#f6b94c" />
              <stop offset="100%" stopColor="#d97b24" />
            </linearGradient>
            <linearGradient id="crystalDark" x1="58" y1="30" x2="74" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#eb9b34" />
              <stop offset="100%" stopColor="#be6318" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="46" r="36" fill="url(#amberHalo)" />
          <g stroke="var(--ink, #231e2c)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72">
            <path d="M46 66 C39 57, 36 47, 39 36" />
            <path d="M39 52 C33 50, 31 46, 33 43 C36 45, 39 48, 39 52 Z" />
            <path d="M38 44 C34 40, 34 36, 37 33 C39 36, 40 40, 38 44 Z" />
            <path d="M41 47 C43 43, 46 41, 48 41" />
            <circle cx="33" cy="56" r="1.4" />
          </g>
          <g>
            <path
              d="M59 18 L73 31 L74 52 L60 68 L47 54 L46 33 Z"
              fill="url(#crystalMain)"
              stroke="#b55d16"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            <path
              d="M59 18 L73 31 L74 52 L60 68 L63 44 Z"
              fill="url(#crystalDark)"
              opacity="0.45"
            />
            <path
              d="M59 24 L67 34 L65 49 L58 60 L51 49 L51 35 Z"
              fill="#ffe8a8"
              opacity="0.45"
            />
            <path
              d="M59 18 L59 24 M46 33 L51 35 M73 31 L67 34 M74 52 L65 49 M47 54 L51 49 M60 68 L58 60"
              stroke="#b55d16"
              strokeWidth="0.9"
              opacity="0.55"
            />
            <path
              d="M59 24 L67 34 L65 49 L58 60 L51 49 L51 35 Z"
              stroke="#fff7df"
              strokeWidth="0.95"
              opacity="0.75"
              strokeLinejoin="round"
            />
          </g>
          <g stroke="var(--ink, #231e2c)" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
            <path d="M74 62 C76 54, 79 47, 81 42 C82 39, 85 39, 85 43 C84 49, 81 56, 79 62" />
            <path d="M79 62 C82 54, 86 47, 89 43 C91 41, 94 42, 92 46 C89 52, 85 59, 81 65" />
            <path d="M81 65 C86 58, 92 53, 96 51 C99 49.5, 100 52, 97 55 C91 61, 84 68, 76 74" />
            <path d="M76 74 C67 80, 56 82, 46 84 C39 85, 34 89, 28 96" />
            <path d="M18 86 C26 75, 34 66, 44 62 C52 59, 60 56, 66 52 C69 50, 71 53, 68 57 C63 63, 56 67, 48 69" />
            <path d="M62 72 C68 69, 73 66, 77 62" strokeWidth="1.1" opacity="0.65" />
            <path d="M65 52.5 C66.5 53.5, 67.5 55, 66.5 56.8" strokeWidth="0.95" opacity="0.6" />
          </g>
          <g stroke="var(--ink, #231e2c)" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" opacity="0.72">
            <path d="M22 92 C26 84, 31 81, 35 79" />
            <path d="M26 85 C22 83, 21 79, 22 76 C25 78, 27 81, 26 85 Z" />
            <path d="M31 83 C35 84, 38 87, 38 90 C34 89, 32 86, 31 83 Z" />
          </g>
          <path d="M80 23 L81.4 27 L85.4 28.4 L81.4 29.8 L80 33.8 L78.6 29.8 L74.6 28.4 L78.6 27 Z" fill="#e59a3c" />
          <path d="M30 58 L31 61 L34 62 L31 63 L30 66 L29 63 L26 62 L29 61 Z" fill="#e59a3c" opacity="0.8" />
          <path d="M77 79 L77.8 81.5 L80.3 82.3 L77.8 83.1 L77 85.6 L76.2 83.1 L73.7 82.3 L76.2 81.5 Z" fill="#e59a3c" opacity="0.75" />
          <circle cx="71" cy="18" r="1.4" fill="#e59a3c" opacity="0.7" />
          <circle cx="44" cy="25" r="1.2" fill="#e59a3c" opacity="0.65" />
        </svg>
      </div>
      <div className="brand-text">
        <h1 className="logo">Amber</h1>
        <p className="tagline">Warm, adaptive protection before fatigue hits.</p>
      </div>
    </div>
  )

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

      <header className="site-header site-header-row">
        {brandLockup}

        <div className="header-controls" ref={settingsRef}>
          {demoSpeed && (
            <button
              type="button"
              className="status-chip"
              onClick={() => setDemoSpeed(false)}
              title="Click to turn off demo speed"
            >
              Demo 60× · Off
            </button>
          )}

          <button
            type="button"
            className={`settings-trigger ${settingsOpen ? 'open' : ''}`}
            aria-expanded={settingsOpen}
            aria-haspopup="true"
            onClick={() => setSettingsOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" />
            </svg>
            <span>Settings</span>
          </button>

          {settingsOpen && (
            <div className="settings-dropdown" role="dialog" aria-label="Settings">
              <div className="sd-section">
                <p className="settings-group-label">Modes</p>
                <Toggle
                  label="Calm Mode"
                  hint={level === 'red' ? 'Always on at high strain' : 'Warms and dims the screen'}
                  on={calm}
                  disabled={level === 'red'}
                  onChange={() => setManualCalm(!manualCalm)}
                />
                <Toggle
                  label="Demo speed"
                  hint="Runs time 60× faster for presentations"
                  on={demoSpeed}
                  onChange={() => setDemoSpeed(!demoSpeed)}
                />
              </div>

              <div className="sd-section">
                <p className="settings-group-label">Sensory comfort</p>
                <SensoryShield
                  shield={shield}
                  onChange={setShield}
                  lateHours={lateBonus > 0}
                  level={level}
                />
                <Toggle
                  label="Pause animations"
                  hint="Stops pulsing and sparkle motion"
                  on={shield.pauseMotion}
                  onChange={() => setShield((s) => ({ ...s, pauseMotion: !s.pauseMotion }))}
                />
                <Toggle
                  label="Glare guard"
                  hint="Softens brightness and late-night glare"
                  on={shield.glareGuard}
                  onChange={() => setShield((s) => ({ ...s, glareGuard: !s.glareGuard }))}
                />
              </div>

              <div className="sd-section">
                <p className="settings-group-label">Reminders & previews</p>
                <Toggle
                  label="Desktop pop-ups"
                  hint={
                    !supported
                      ? 'Not supported in this browser'
                      : notifStatus === 'denied'
                        ? 'Blocked in browser settings'
                        : 'Reminds you at 20, 35, 50 min & high strain'
                  }
                  on={reminders.notifications && notifStatus === 'granted'}
                  disabled={!supported || notifStatus === 'denied'}
                  onChange={handleToggleNotifs}
                />
                <Toggle
                  label="Soft bell chime"
                  hint="Gentle tone when a break is due"
                  on={reminders.bell}
                  onChange={() => setReminders((r) => ({ ...r, bell: !r.bell }))}
                />
                <div className="sd-preview-row">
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
                      {notifStatus === 'granted' ? 'Test pop-up' : 'Enable pop-up'}
                    </button>
                  )}
                </div>
              </div>

              <div className="sd-section">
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
                  For system-wide tinting across apps, pair with <strong>Windows Night light</strong> (Win + A).
                </p>
              </div>
            </div>
          )}
        </div>
      </header>

      {view === 'library' && (
        <ResetLibrary
          suggestion={suggestion}
          onPick={pickExercise}
          onBack={() => setView('home')}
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
        <TypingSensing onBack={() => setView('home')} />
      )}

      <CameraCheck
        isOpen={view === 'camera'}
        onOpen={() => setView('camera')}
        onBack={() => setView('home')}
        reminders={reminders}
        notifStatus={notifStatus}
      />

      {view === 'home' && (
        <main className="home-shell">
          <div className="home-grid home-grid-balanced">
            <section className="hero-panel hero-panel-top">
              <div className="orb orb-special">
                <div className="glow" />
                <div className="orb-aura" aria-hidden="true" />
                <div className="orb-sparkles" aria-hidden="true">
                  <svg className="spark s1" viewBox="0 0 24 24">
                    <path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" />
                  </svg>
                  <svg className="spark s2" viewBox="0 0 24 24">
                    <path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" />
                  </svg>
                  <svg className="spark s3" viewBox="0 0 24 24">
                    <path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" />
                  </svg>
                  <svg className="spark s4" viewBox="0 0 24 24">
                    <path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" />
                  </svg>
                  <svg className="spark s5" viewBox="0 0 24 24">
                    <path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" />
                  </svg>
                </div>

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

            <section className="action-panel action-panel-clean">
              <div ref={suggestionRef} style={{ scrollMarginTop: '24px' }}>
                <SuggestionCard
                  key={`${suggestion.exercise.id}-${recentDrained ? 'drained' : recentHeadache ? 'headache' : 'base'}`}
                  suggestion={suggestion}
                  onStart={pickExercise}
                />
              </div>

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
                    {EXERCISES.length} guided exercises for head, eyes, neck, back and hands
                  </span>
                </span>
                <svg className="browse-chevron" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 6 L15 12 L9 18" />
                </svg>
              </button>

              <div className="tool-row">
                <button
                  type="button"
                  className="tool-card"
                  onClick={() => setView('camera')}
                >
                  <span className="tool-card-top">
                    <span className="tool-card-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" />
                        <circle cx="12" cy="12.5" r="3.2" />
                      </svg>
                    </span>
                    <span className="tool-card-arrow" aria-hidden="true">→</span>
                  </span>
                  <span className="tool-card-title">Camera Check</span>
                  <span className="tool-card-sub">Posture & tension guard</span>
                </button>

                <button
                  type="button"
                  className="tool-card"
                  onClick={() => setView('typing')}
                >
                  <span className="tool-card-top">
                    <span className="tool-card-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d="M6 4h9l3 3v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
                        <path d="M8.5 11h7M8.5 15h4.5" />
                      </svg>
                    </span>
                    <span className="tool-card-arrow" aria-hidden="true">→</span>
                  </span>
                  <span className="tool-card-title">Pocket Note</span>
                  <span className="tool-card-sub">Typing rhythm scratchpad</span>
                </button>
              </div>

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
                    aria-pressed={Boolean(selectedLogs.headache)}
                    style={
                      selectedLogs.headache
                        ? {
                            borderColor: 'var(--accent)',
                            boxShadow: '0 0 0 2px color-mix(in srgb, var(--accent) 28%, transparent)',
                            fontWeight: 600,
                          }
                        : undefined
                    }
                    onClick={() => logMoment('headache')}
                  >
                    <span className="log-dot" aria-hidden="true" />
                    <span>I have a headache</span>
                  </button>
                  <button
                    type="button"
                    className="log-btn log-drained"
                    aria-pressed={Boolean(selectedLogs.drained)}
                    style={
                      selectedLogs.drained
                        ? {
                            borderColor: 'var(--accent)',
                            boxShadow: '0 0 0 2px color-mix(in srgb, var(--accent) 28%, transparent)',
                            fontWeight: 600,
                          }
                        : undefined
                    }
                    onClick={() => logMoment('drained')}
                  >
                    <span className="log-dot" aria-hidden="true" />
                    <span>I feel drained</span>
                  </button>
                </div>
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
