// Generates a warm Amber orb icon as a PNG data URL for OS notifications
let cachedIcon = null
function getAmberIcon() {
  if (cachedIcon) return cachedIcon
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    const ctx = canvas.getContext('2d')

    const bg = ctx.createRadialGradient(64, 48, 12, 64, 64, 60)
    bg.addColorStop(0, '#ffe3a3')
    bg.addColorStop(0.55, '#f2b544')
    bg.addColorStop(1, '#c9721e')

    ctx.beginPath()
    ctx.arc(64, 64, 56, 0, Math.PI * 2)
    ctx.fillStyle = bg
    ctx.fill()

    // Inner calm ring
    ctx.beginPath()
    ctx.arc(64, 64, 38, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)'
    ctx.lineWidth = 6
    ctx.stroke()

    cachedIcon = canvas.toDataURL('image/png')
    return cachedIcon
  } catch {
    return undefined
  }
}
export async function playSoftBell() {
  let ctx

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return

    ctx = new AudioCtx()

    if (ctx.state === 'suspended') {
      await ctx.resume()
    }

    const now = ctx.currentTime

    const notes = [
      { freq: 528, gain: 0.12, decay: 2.4 },
      { freq: 1056, gain: 0.035, decay: 1.5 },
    ]

    for (const n of notes) {
      const osc = ctx.createOscillator()
      const vol = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(n.freq, now)

      vol.gain.setValueAtTime(0.0001, now)
      vol.gain.exponentialRampToValueAtTime(n.gain, now + 0.04)
      vol.gain.exponentialRampToValueAtTime(0.0001, now + n.decay)

      osc.connect(vol)
      vol.connect(ctx.destination)

      osc.start(now)
      osc.stop(now + n.decay + 0.1)
    }

    setTimeout(() => {
      ctx.close().catch(() => {})
    }, 3000)
  } catch {
    if (ctx && ctx.state !== 'closed') {
      ctx.close().catch(() => {})
    }
  }
}



export function notificationsSupported() {
  return typeof window !== 'undefined' && 'Notification' in window
}

export async function requestNotificationPermission() {
  if (!notificationsSupported()) return 'unsupported'
  if (Notification.permission === 'granted') return 'granted'
  if (Notification.permission === 'denied') return 'denied'
  try {
    return await Notification.requestPermission()
  } catch {
    return 'denied'
  }
}

export function sendBreakNotification({ title, body, onClick }) {
  if (!notificationsSupported() || Notification.permission !== 'granted') return
  try {
    const n = new Notification(title, {
      body,
      icon: getAmberIcon(),
      tag: 'amber-break-reminder',
      renotify: true,
      silent: true, // prevents harsh OS ding so the soft bell stays calm
    })
    n.onclick = () => {
      window.focus()
      if (onClick) onClick()
      n.close()
    }
  } catch {
    // Ignore notification errors in restricted contexts
  }
}
