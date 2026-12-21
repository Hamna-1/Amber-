export const LOGS_KEY = 'amber-logs'

export function loadLogs() {
  try {
    const raw = localStorage.getItem(LOGS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveLogs(logs) {
  try {
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs))
  } catch {
    // storage unavailable: logs still work in memory for this visit
  }
}

export function createLog({ type, activeSeconds, score, calm }) {
  const now = new Date()
  return {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: now.toISOString(),
    type, // 'headache' | 'drained'
    activeMinutes: Math.max(0, Math.round(activeSeconds / 60)),
    score,
    hour: now.getHours(),
    calm: Boolean(calm),
    demo: false,
  }
}

// True if a headache was logged within the last `windowMinutes` minutes
export function hasRecentHeadache(logs, windowMinutes = 60) {
  const cutoff = Date.now() - windowMinutes * 60 * 1000
  return logs.some(
    (entry) =>
      entry.type === 'headache' &&
      !entry.demo &&
      new Date(entry.timestamp).getTime() >= cutoff
  )
}

export function makeDemoLogs() {
  const now = new Date()
  const samples = [
    { daysAgo: 6, hour: 22, min: 35, type: 'headache', activeMinutes: 94, score: 88, calm: false },
    { daysAgo: 5, hour: 15, min: 20, type: 'drained', activeMinutes: 58, score: 62, calm: false },
    { daysAgo: 5, hour: 23, min: 10, type: 'headache', activeMinutes: 102, score: 95, calm: false },
    { daysAgo: 4, hour: 16, min: 45, type: 'drained', activeMinutes: 64, score: 68, calm: false },
    { daysAgo: 3, hour: 21, min: 50, type: 'headache', activeMinutes: 86, score: 81, calm: false },
    { daysAgo: 2, hour: 14, min: 15, type: 'drained', activeMinutes: 52, score: 57, calm: false },
    { daysAgo: 2, hour: 23, min: 25, type: 'headache', activeMinutes: 97, score: 92, calm: true },
    { daysAgo: 1, hour: 17, min: 5, type: 'drained', activeMinutes: 71, score: 74, calm: false },
    { daysAgo: 1, hour: 22, min: 15, type: 'headache', activeMinutes: 89, score: 84, calm: false },
    { daysAgo: 0, hour: 13, min: 40, type: 'drained', activeMinutes: 46, score: 51, calm: false },
  ]

  return samples
    .map((s, idx) => {
      const d = new Date(now)
      d.setDate(d.getDate() - s.daysAgo)
      d.setHours(s.hour, s.min, 0, 0)
      return {
        id: `demo-${idx}-${d.getTime()}`,
        timestamp: d.toISOString(),
        type: s.type,
        activeMinutes: s.activeMinutes,
        score: s.score,
        hour: s.hour,
        calm: s.calm,
        demo: true,
      }
    })
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
}

export function formatHour(hour) {
  const h = ((hour % 24) + 24) % 24
  if (h === 0) return '12 AM'
  if (h === 12) return '12 PM'
  return h < 12 ? `${h} AM` : `${h - 12} PM`
}

export function computeInsights(logs) {
  const buckets = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    headache: 0,
    drained: 0,
    total: 0,
  }))

  let headaches = 0
  let drained = 0
  let headacheMinutesSum = 0
  let lateHeadaches = 0
  let uncalmedHeadaches = 0

  for (const entry of logs) {
    const h = typeof entry.hour === 'number' ? entry.hour : new Date(entry.timestamp).getHours()
    const bucket = buckets[h]
    if (!bucket) continue

    if (entry.type === 'headache') {
      bucket.headache += 1
      headaches += 1
      headacheMinutesSum += entry.activeMinutes || 0
      if (h >= 21 || h < 5) lateHeadaches += 1
      if (!entry.calm) uncalmedHeadaches += 1
    } else {
      bucket.drained += 1
      drained += 1
    }
    bucket.total += 1
  }

  const maxBucket = Math.max(1, ...buckets.map((b) => b.total))
  const peak = buckets.reduce((best, b) => (b.total > best.total ? b : best), buckets[0])
  const avgHeadacheMinutes = headaches > 0 ? Math.round(headacheMinutesSum / headaches) : 0
  const sentences = []

  if (logs.length === 0) {
    sentences.push('Log a headache or drained moment whenever it happens, or load sample data to preview insights.')
  } else {
    if (headaches > 0) {
      sentences.push(
        `Your headaches usually followed sessions around ${avgHeadacheMinutes} minutes long.`
      )
      if (lateHeadaches >= Math.ceil(headaches / 2)) {
        sentences.push(`${lateHeadaches} of your ${headaches} headaches happened at 9 PM or later.`)
      }
      if (uncalmedHeadaches >= Math.ceil(headaches / 2)) {
        sentences.push(`Calm Mode was off for ${uncalmedHeadaches} of your ${headaches} logged headaches.`)
      }
    }
    if (peak.total > 0) {
      sentences.push(`Your peak strain hour is ${formatHour(peak.hour)} (${peak.total} ${peak.total === 1 ? 'log' : 'logs'}).`)
    }
  }

  return {
    buckets,
    maxBucket,
    headaches,
    drained,
    total: logs.length,
    avgHeadacheMinutes,
    peakHour: peak.total > 0 ? formatHour(peak.hour) : '—',
    sentences,
    hasDemo: logs.some((e) => e.demo),
  }
}
