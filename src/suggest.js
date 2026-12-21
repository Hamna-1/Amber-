import { EXERCISES } from './exercises.js'

// Picks one reset for the current situation and explains why.
// recentHeadache is a slot for the migraine layer (built next).
export function getSuggestion({ level, activeSeconds, hour, recentHeadache = false }) {
  const minutes = Math.floor(activeSeconds / 60)
  const late = hour >= 22 || hour < 5

  let id
  let reason
  let urgent = true

  if (recentHeadache) {
    id = 'palming'
    reason = 'You logged a headache recently. Rest your eyes in warm darkness.'
  } else if (level === 'red') {
    id = 'lily'
    reason = 'Strain is high. Slow breathing settles your body before you carry on.'
  } else if (late && level === 'yellow') {
    id = 'lily'
    reason = 'It is late and strain is building. Slow breathing helps you wind down.'
  } else if (minutes >= 50) {
    id = 'side-bend'
    reason = `${minutes} minutes without a break. Stretch out your back.`
  } else if (minutes >= 35) {
    id = 'shoulder-rolls'
    reason = `${minutes} minutes at the screen. Loosen your neck and shoulders.`
  } else if (minutes >= 20) {
    id = 'far-focus'
    reason = `${minutes} minutes in. Look 20 feet away to rest your eyes.`
  } else {
    id = 'lily'
    reason = 'Nothing urgent yet. A calm minute is always welcome.'
    urgent = false
  }

  const exercise = EXERCISES.find((e) => e.id === id)
  return { exercise, reason, urgent }
}