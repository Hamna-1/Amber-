import { useEffect, useRef, useState } from 'react'
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import BackButton from './BackButton.jsx'
import { playSoftBell, sendBreakNotification } from './companion.js'
import { startBackgroundInterval } from './backgroundTimer.js'

const DRIFT_HOLD_MS = 3000      // Must persist 3s before alerting
const ALERT_COOLDOWN_MS = 45000 // Wait 45s between background alerts

function getBlendshapeScore(blendshapes, name) {
  if (!blendshapes || !blendshapes.categories) return 0
  const hit = blendshapes.categories.find((c) => c.categoryName === name)
  return hit ? hit.score : 0
}

export default function CameraCheck({
  isOpen,
  onOpen,
  onBack,
  reminders,
  notifStatus,
}) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const landmarkerRef = useRef(null)
  const stopLoopRef = useRef(null)
  const baselineRef = useRef(null)
  const lastAlertRef = useRef(0)
  const activeCueStartRef = useRef({ key: null, since: 0 })
  const latestMetricsRef = useRef(null)

  const [cameraOn, setCameraOn] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [calibrated, setCalibrated] = useState(false)
  const [backgroundMode, setBackgroundMode] = useState(false)
  const [live, setLive] = useState({
    tilt: 0,
    browTension: 0,
    squint: 0,
    distancePct: 0,
    dropPct: 0,
    hasFace: false,
  })
  const [status, setStatus] = useState({
    label: 'Camera is off',
    tone: 'neutral',
    tip: 'Start the camera to check posture, neck tilt, and tension cues.',
  })

  const startCamera = async () => {
    try {
      setError('')
      setLoading(true)

      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      )

      landmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        numFaces: 1,
        outputFaceBlendshapes: true,
      })

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })

      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      setStatus({
        label: 'Looking for your face...',
        tone: 'warn',
        tip: 'Sit comfortably facing the screen, then tap "Set good posture".',
      })
      setCameraOn(true)
    } catch (err) {
      console.error('Camera detection error:', err)
      setError(
        err.message ||
          'Camera or face model could not start. Check camera permission and internet.'
      )
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      landmarkerRef.current?.close()
      landmarkerRef.current = null
      setCameraOn(false)
    } finally {
      setLoading(false)
    }
  }

  const stopCamera = () => {
    if (stopLoopRef.current) {
      stopLoopRef.current()
      stopLoopRef.current = null
    }
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    landmarkerRef.current?.close()
    landmarkerRef.current = null
    baselineRef.current = null
    activeCueStartRef.current = { key: null, since: 0 }
    lastAlertRef.current = 0

    if (videoRef.current) videoRef.current.srcObject = null

    setCameraOn(false)
    setCalibrated(false)
    setBackgroundMode(false)
    setLive({
      tilt: 0,
      browTension: 0,
      squint: 0,
      distancePct: 0,
      dropPct: 0,
      hasFace: false,
    })
    setStatus({
      label: 'Camera is off',
      tone: 'neutral',
      tip: 'Start the camera to check posture, neck tilt, and tension cues.',
    })
  }

  // If the user leaves Camera Check without opting into background monitoring, stop the camera.
  useEffect(() => {
    if (!isOpen && cameraOn && !backgroundMode) {
      stopCamera()
    }
  }, [isOpen, cameraOn, backgroundMode])

  const calibrateBaseline = () => {
    if (!latestMetricsRef.current) return
    baselineRef.current = { ...latestMetricsRef.current }
    activeCueStartRef.current = { key: null, since: 0 }
    setCalibrated(true)
    setStatus({
      label: 'Posture baseline saved',
      tone: 'good',
      tip: 'Amber will now gently watch for slouching, neck tilt, and brow tension.',
    })
  }

  useEffect(() => {
    if (!cameraOn) return

    const detect = () => {
      const now = performance.now()
      const video = videoRef.current
      const landmarker = landmarkerRef.current

      if (
        !video ||
        !landmarker ||
        video.readyState < 2 ||
        video.videoWidth === 0
      ) {
        return
      }

      try {
        const result = landmarker.detectForVideo(video, now)

        if (result.faceLandmarks && result.faceLandmarks.length > 0) {
          const lm = result.faceLandmarks[0]
          const leftEye = lm[33]
          const rightEye = lm[263]
          const nose = lm[1]

          const dy = (rightEye.y - leftEye.y) * video.videoHeight
          const dx = (rightEye.x - leftEye.x) * video.videoWidth
          const tiltDeg = Math.atan2(dy, dx) * (180 / Math.PI)

          const eyeDist = Math.hypot(rightEye.x - leftEye.x, rightEye.y - leftEye.y)
          const centerY = nose.y

          const bs = result.faceBlendshapes?.[0]
          const browTension = Math.max(
            getBlendshapeScore(bs, 'browDownLeft'),
            getBlendshapeScore(bs, 'browDownRight')
          )
          const squint = Math.max(
            getBlendshapeScore(bs, 'eyeSquintLeft'),
            getBlendshapeScore(bs, 'eyeSquintRight')
          )

          const current = { tiltDeg, eyeDist, centerY, browTension, squint }
          latestMetricsRef.current = current

          const base = baselineRef.current
          const relTilt = base ? Math.abs(tiltDeg - base.tiltDeg) : Math.abs(tiltDeg)
          const distancePct = base
            ? Math.round(((eyeDist - base.eyeDist) / base.eyeDist) * 100)
            : 0
          const dropPct = base ? Math.round((centerY - base.centerY) * 100) : 0

          setLive({
            tilt: Math.round(relTilt),
            browTension: Math.round(browTension * 100),
            squint: Math.round(squint * 100),
            distancePct,
            dropPct,
            hasFace: true,
          })

          let cue = null
          if (relTilt > 9) {
            cue = {
              key: 'tilt',
              label: 'Neck tilted',
              tone: 'warn',
              tip: `Head tilted ~${Math.round(relTilt)}°. Level your ears gently over your shoulders.`,
            }
          } else if (base && dropPct > 6) {
            cue = {
              key: 'slouch',
              label: 'Slouch detected',
              tone: 'warn',
              tip: 'Your head dropped lower than your baseline. Lengthen your spine slightly.',
            }
          } else if (base && distancePct > 22) {
            cue = {
              key: 'close',
              label: 'Leaning too close',
              tone: 'warn',
              tip: 'You moved closer to the screen than your baseline. Sit back comfortably.',
            }
          } else if (browTension > 0.38) {
            cue = {
              key: 'tension',
              label: 'Brow tension noticed',
              tone: 'alert',
              tip: 'Your brow looks furrowed—you may be stressed or straining. A short breathing or temple reset could help.',
            }
          } else if (squint > 0.42) {
            cue = {
              key: 'squint',
              label: 'Squinting detected',
              tone: 'warn',
              tip: 'Try zooming text in, raising Warm Tint, or taking a 20-20-20 eye break.',
            }
          }

          if (cue) {
            if (activeCueStartRef.current.key !== cue.key) {
              activeCueStartRef.current = { key: cue.key, since: now }
            } else if (now - activeCueStartRef.current.since >= DRIFT_HOLD_MS) {
              setStatus({ label: cue.label, tone: cue.tone, tip: cue.tip })

              // Fire soft bell chime / desktop pop-up when in background pill OR another tab/browser
              const shouldAlert = backgroundMode || document.hidden
              if (
                shouldAlert &&
                Date.now() - lastAlertRef.current >= ALERT_COOLDOWN_MS
              ) {
                lastAlertRef.current = Date.now()
                if (reminders?.bell) playSoftBell()
                if (reminders?.notifications && notifStatus === 'granted') {
                  sendBreakNotification({
                    title: `Amber · ${cue.label}`,
                    body: cue.tip,
                    onClick: onOpen,
                  })
                }
              }
            }
          } else {
            activeCueStartRef.current = { key: null, since: 0 }
            setStatus({
              label: base ? 'Steady posture' : 'Face ready · Calibrate',
              tone: base ? 'good' : 'neutral',
              tip: base
                ? 'Everything looks comfortable relative to your baseline.'
                : 'Sit upright comfortably and tap "Set good posture" for accurate tracking.',
            })
          }
        } else {
          latestMetricsRef.current = null
          setLive((prev) => ({ ...prev, hasFace: false }))
          setStatus({
            label: 'Face not in frame',
            tone: 'neutral',
            tip: 'Step back into view when you are ready.',
          })
        }
      } catch (err) {
        console.error('FaceLandmarker error:', err)
      }
    }

    // Run in a Web Worker timer so switching tabs or browsers won't pause detection
    const stop = startBackgroundInterval(detect, 250)
    stopLoopRef.current = stop

    return () => {
      stop()
      stopLoopRef.current = null
    }
  }, [cameraOn, backgroundMode, reminders, notifStatus, onOpen])

  useEffect(() => {
    return () => {
      if (stopLoopRef.current) stopLoopRef.current()
      streamRef.current?.getTracks().forEach((t) => t.stop())
      landmarkerRef.current?.close()
    }
  }, [])

  const toneColor =
    status.tone === 'good'
      ? 'var(--accent)'
      : status.tone === 'alert'
        ? '#b84a2a'
        : status.tone === 'warn'
          ? '#b86b17'
          : 'var(--ink)'

  const metricCardStyle = {
    padding: '10px 12px',
    borderRadius: '12px',
    border: '1px solid var(--line, rgba(0,0,0,0.1))',
    background: 'color-mix(in srgb, var(--panel, #fff) 65%, transparent)',
    color: 'var(--ink)',
  }

  return (
    <>
      {/* Full Camera Check view — kept mounted when hidden so background video keeps running */}
      <main
        className="camera-check"
        style={{
          display: isOpen ? 'block' : 'none',
          width: 'min(900px, 94vw)',
          margin: '0 auto 32px',
        }}
      >
        <section
          className="camera-card"
          style={{
            background: 'var(--panel)',
            color: 'var(--ink)',
            border: '1px solid var(--line, rgba(0,0,0,0.08))',
            borderRadius: '24px',
            padding: '24px 28px',
            boxShadow: '0 8px 28px rgba(0,0,0,0.06)',
          }}
        >
          <div className="topbar" style={{ marginBottom: '14px' }}>
            <BackButton onClick={onBack} label="Home" />
          </div>

          <h2 style={{ margin: '0 0 6px', color: 'var(--ink)' }}>Posture & Tension Guard</h2>
          <p style={{ margin: '0 0 16px', opacity: 0.78, color: 'var(--ink)' }}>
            Calibrate your upright posture once. Amber watches for neck tilt,
            slouching, brow tension, and squinting—100% in your browser.
          </p>

          <div
            className="camera-preview"
            style={{
              borderRadius: '16px',
              overflow: 'hidden',
              border: '1px solid var(--line, rgba(0,0,0,0.12))',
              background: 'color-mix(in srgb, var(--bg, #111) 35%, var(--panel, #fff))',
              maxHeight: '340px',
            }}
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{ width: '100%', display: 'block', transform: 'scaleX(-1)' }}
            />
            {!cameraOn && (
              <div className="camera-placeholder" style={{ color: 'var(--ink)', opacity: 0.7 }}>
                <span>📷</span>
                <p>Camera preview stays strictly on your device</p>
              </div>
            )}
          </div>

          {error && (
            <p className="camera-error" style={{ marginTop: '12px', color: '#b84a2a' }}>
              {error}
            </p>
          )}

          <div
            style={{
              marginTop: '14px',
              padding: '12px 16px',
              borderRadius: '14px',
              border: '1px solid var(--line, rgba(0,0,0,0.1))',
              background: 'color-mix(in srgb, var(--accent) 8%, transparent)',
            }}
          >
            <strong style={{ color: toneColor }}>● {status.label}</strong>
            <p style={{ margin: '4px 0 0', fontSize: '0.92rem', opacity: 0.85 }}>
              {status.tip}
            </p>
          </div>

          {cameraOn && (
            <>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                  gap: '10px',
                  marginTop: '12px',
                }}
              >
                <div style={metricCardStyle}>
                  <div style={{ fontSize: '0.74rem', opacity: 0.7 }}>Neck tilt</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 600 }}>
                    {live.hasFace ? `${live.tilt}°` : '—'}
                  </div>
                </div>
                <div style={metricCardStyle}>
                  <div style={{ fontSize: '0.74rem', opacity: 0.7 }}>Slouch drop</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 600 }}>
                    {calibrated && live.hasFace ? `${live.dropPct}%` : 'Calibrate'}
                  </div>
                </div>
                <div style={metricCardStyle}>
                  <div style={{ fontSize: '0.74rem', opacity: 0.7 }}>Brow tension</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 600 }}>
                    {live.hasFace ? `${live.browTension}%` : '—'}
                  </div>
                </div>
                <div style={metricCardStyle}>
                  <div style={{ fontSize: '0.74rem', opacity: 0.7 }}>Eye squint</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 600 }}>
                    {live.hasFace ? `${live.squint}%` : '—'}
                  </div>
                </div>
              </div>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginTop: '14px',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  border: '1px solid var(--line, rgba(0,0,0,0.1))',
                  background: 'color-mix(in srgb, var(--panel, #fff) 55%, transparent)',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                }}
              >
                <input
                  type="checkbox"
                  checked={backgroundMode}
                  onChange={(e) => setBackgroundMode(e.target.checked)}
                />
                <span>
                  <strong>Keep running in background pill</strong> — alerts you via
                  bell/pop-up when you drift while Amber is open.
                </span>
              </label>
            </>
          )}

          <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexWrap: 'wrap' }}>
            {!cameraOn ? (
              <button
                type="button"
                className="data-btn"
                onClick={startCamera}
                disabled={loading}
              >
                {loading ? 'Loading AI model...' : 'Start camera'}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="data-btn"
                  onClick={calibrateBaseline}
                  disabled={!live.hasFace}
                >
                  {calibrated ? 'Recalibrate good posture' : 'Set good posture'}
                </button>
                <button type="button" className="data-btn" onClick={stopCamera}>
                  Stop camera
                </button>
              </>
            )}
          </div>

          <small style={{ display: 'block', marginTop: '14px', opacity: 0.72, color: 'var(--ink)' }}>
            100% on-device via MediaPipe Face Landmarker. No video is ever recorded,
            saved, or uploaded. Tension and squint cues are wellbeing prompts only—not
            a medical or emotion diagnosis.
          </small>
        </section>
      </main>

      {/* Tiny collapsed status pill when running silently in the background */}
      {!isOpen && cameraOn && backgroundMode && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            left: '18px',
            bottom: '18px',
            zIndex: 900,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 12px',
            borderRadius: '999px',
            background: 'var(--panel)',
            color: 'var(--ink)',
            border: '1px solid var(--line, rgba(0,0,0,0.14))',
            boxShadow: '0 8px 24px rgba(0,0,0,0.14)',
            fontSize: '0.84rem',
            fontWeight: 500,
          }}
        >
          <button
            type="button"
            onClick={onOpen}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              background: 'none',
              border: 'none',
              color: 'inherit',
              font: 'inherit',
              cursor: 'pointer',
              padding: 0,
            }}
            title="Open Posture & Tension Guard"
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: toneColor,
                display: 'inline-block',
              }}
            />
            <span>{status.label}</span>
          </button>

          <button
            type="button"
            onClick={stopCamera}
            aria-label="Stop background camera"
            title="Stop camera"
            style={{
              marginLeft: '4px',
              background: 'none',
              border: 'none',
              color: 'inherit',
              opacity: 0.65,
              cursor: 'pointer',
              fontSize: '0.95rem',
              lineHeight: 1,
              padding: '0 2px',
            }}
          >
            ×
          </button>
        </div>
      )}
    </>
  )
}
