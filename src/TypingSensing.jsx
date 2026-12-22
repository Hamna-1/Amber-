
import { useState, useRef } from 'react'

export default function TypingSensing({ onBack }) {
  const [text, setText] = useState('')
  const [stats, setStats] = useState({
    keys: 0,
    pauses: 0,
    bursts: 0,
    backspaces: 0,
  })

  const lastKey = useRef(0)
  const burstKeys = useRef(0)

  function handleTyping(e) {
    const now = Date.now()
    const gap = lastKey.current ? now - lastKey.current : 0

    setStats((s) => ({
      keys: s.keys + 1,
      pauses: s.pauses + (gap > 5000 ? 1 : 0),
      bursts: s.bursts + (gap > 0 && gap < 150 ? 1 : 0),
      backspaces:
        s.backspaces +
        (e.nativeEvent.inputType === 'deleteContentBackward' ? 1 : 0),
    }))

    burstKeys.current += 1
    lastKey.current = now
    setText(e.target.value)
  }

  const message =
    stats.pauses > 0
      ? 'You took a pause. A gentle reset may help.'
      : stats.bursts > 5
        ? 'Fast typing detected. Relax your hands for a moment.'
        : 'Your typing rhythm is being observed locally.'

  return (
    <section className="typing-sensing">

      <button
        type="button"
        onClick={onBack}
        className="typing-back-btn"
      >
        ← Back to Library
      </button>

      <h2>Typing Rhythm Check</h2>

      <p>
        Type naturally. Amber observes typing rhythm
        to suggest gentle breaks.
      </p>

      <textarea
        value={text}
        onChange={handleTyping}
        placeholder="Start typing here..."
        rows={4}
      />

      <div className="typing-stats">
        <span>Keystrokes: {stats.keys}</span>
        <span>Pauses: {stats.pauses}</span>
        <span>Fast bursts: {stats.bursts}</span>
        <span>Corrections: {stats.backspaces}</span>
      </div>

      <p className="typing-message">{message}</p>

      <small>
        Private by design. Typing data stays in this browser
        and is not uploaded. This is a wellbeing aid,
        not an anxiety or burnout diagnosis.
      </small>

    </section>
  )
}
