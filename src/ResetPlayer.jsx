
import { useState, useEffect, useRef } from 'react'
import Visual from './visuals.jsx'
import BackButton from './BackButton.jsx'
import { durationOf } from './exercises.js'

export default function ResetPlayer({ exercise, onDone, onStop }) {
  const total = durationOf(exercise)
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)
  const completedRef = useRef(false)

  useEffect(() => {
    if (elapsed >= total) {
      if (!completedRef.current) {
        completedRef.current = true
        onDone()
      }
      return
    }

    if (paused) return

    const id = setTimeout(() => {
      setElapsed((e) => e + 1)
    }, 1000)

    return () => clearTimeout(id)
  }, [elapsed, total, paused, onDone])

  const restart = () => {
    completedRef.current = false
    setElapsed(0)
    setPaused(false)
  }

  let acc = 0
  let step = exercise.steps[exercise.steps.length - 1]

  for (const s of exercise.steps) {
    acc += s.seconds
    if (elapsed < acc) {
      step = s
      break
    }
  }

  const left = Math.max(0, total - elapsed)
  const bodyMove = ['neck', 'back', 'hands'].includes(exercise.category)

  return (
    <section className="player">
      <div className="topbar">
        <BackButton onClick={onStop} label="Library" />
        <p className="topbar-name">{exercise.name}</p>
      </div>

      <div className="stage">
        <Visual type={exercise.visual} variant={step.variant} />
      </div>

      <p className={`step-text ${step.text.length < 20 ? 'big' : ''}`} aria-live="polite">
        {paused ? 'Exercise paused. Take your time.' : step.text}
      </p>

      <div className="progress" aria-hidden="true">
        <span style={{ width: `${(elapsed / total) * 100}%` }} />
      </div>

      <p className="time">
        {paused ? 'Paused' : `${left} seconds left`}
      </p>

      <div className="player-controls">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? 'Resume' : 'Pause'}
        </button>

        <button type="button" onClick={restart}>
          Restart
        </button>

        <button type="button" onClick={onDone}>
          Finish
        </button>
      </div>

      {bodyMove && (
        <p className="note">
          Move gently and stop if anything hurts.
        </p>
      )}
    </section>
  )
}
