import { notificationsSupported } from './companion.js'

export default function RemindersCard({
  reminders,
  notifStatus,
  onToggleNotifs,
  onToggleBell,
  onTestBell,
  onTestNotif,
}) {
  const supported = notificationsSupported()

  return (
    <section className="shield-card">
      <div className="shield-head">
        <div>
          <p className="shield-title">Background reminders</p>
          <p className="shield-sub">
            Works while you are in other tabs or apps.
          </p>
        </div>
        {(reminders.notifications || reminders.bell) && (
          <span className="shield-active-pill">On</span>
        )}
      </div>

      <div className="row">
        <div>
          <p className="row-title">Desktop pop-ups</p>
          <p className="row-hint">
            {!supported
              ? 'Not supported in this browser'
              : notifStatus === 'denied'
                ? 'Blocked in browser settings'
                : 'Reminds you at 20, 35, 50 min and high strain'}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={reminders.notifications && notifStatus === 'granted'}
          aria-label="Desktop pop-ups"
          className={`switch ${reminders.notifications && notifStatus === 'granted' ? 'on' : ''}`}
          disabled={!supported || notifStatus === 'denied'}
          onClick={onToggleNotifs}
        >
          <span />
        </button>
      </div>

      <div className="row">
        <div>
          <p className="row-title">Soft bell chime</p>
          <p className="row-hint">Plays a gentle tone when a break is due</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={reminders.bell}
          aria-label="Soft bell chime"
          className={`switch ${reminders.bell ? 'on' : ''}`}
          onClick={onToggleBell}
        >
          <span />
        </button>
      </div>

      <div className="reminder-actions">
        <button type="button" className="data-btn" onClick={onTestBell}>
          Test bell
        </button>
        {supported && notifStatus === 'granted' && (
          <button type="button" className="data-btn" onClick={onTestNotif}>
            Test pop-up
          </button>
        )}
      </div>

      <p className="os-tip">
        For system-wide screen tinting across other apps, pair Amber with{' '}
        <strong>Windows Night light</strong> (Win + A).
      </p>
    </section>
  )
}
