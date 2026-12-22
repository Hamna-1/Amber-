
import { useEffect, useRef, useState } from 'react'
import { FaceDetector, FilesetResolver } from '@mediapipe/tasks-vision'

export default function CameraCheck({ onBack }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const detectorRef = useRef(null)
  const frameRef = useRef(null)

  const [cameraOn, setCameraOn] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState({
    label: 'Camera is off',
    color: 'gray',
    tip: 'Start camera to check your position.',
  })
  const [faceBox, setFaceBox] = useState(null)

  const startCamera = async () => {
    try {
      setError('')
      setLoading(true)

      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      )

      detectorRef.current = await FaceDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite',
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        minDetectionConfidence: 0.5,
      })

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })

      streamRef.current = stream
      videoRef.current.srcObject = stream

      await videoRef.current.play()

      setStatus({
        label: 'Searching for face...',
        color: 'yellow',
        tip: 'Keep your face visible in the camera.',
      })

      setCameraOn(true)
    } catch (err) {
      console.error('Camera detection error:', err)

      setError(
        err.message ||
          'Camera or face detection could not start. Check permission and internet.'
      )

      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null

      detectorRef.current?.close()
      detectorRef.current = null

      setCameraOn(false)
    } finally {
      setLoading(false)
    }
  }

  const stopCamera = () => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current)
    }

    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null

    detectorRef.current?.close()
    detectorRef.current = null

    if (videoRef.current) {
      videoRef.current.srcObject = null
    }

    setCameraOn(false)
    setFaceBox(null)

    setStatus({
      label: 'Camera is off',
      color: 'gray',
      tip: 'Start camera to check your position.',
    })
  }

  useEffect(() => {
    if (!cameraOn) return

    let active = true

    const detect = () => {
      if (!active) return

      const video = videoRef.current
      const detector = detectorRef.current

      if (
        video &&
        detector &&
        video.readyState >= 2 &&
        video.videoWidth > 0
      ) {
        try {
          const result = detector.detectForVideo(
            video,
            performance.now()
          )

          if (result.detections.length > 0) {
            const box = result.detections[0].boundingBox

            const centerX =
              (box.originX + box.width / 2) / video.videoWidth

            const faceWidth = box.width / video.videoWidth

            // Video is mirrored, so flip the box horizontally too.
            const left =
              ((video.videoWidth - box.originX - box.width) /
                video.videoWidth) *
              100

            setFaceBox({
              left,
              top: (box.originY / video.videoHeight) * 100,
              width: (box.width / video.videoWidth) * 100,
              height: (box.height / video.videoHeight) * 100,
            })

            if (centerX < 0.35 || centerX > 0.65) {
              setStatus({
                label: 'Face detected · Adjust position',
                color: 'yellow',
                tip: 'Move your face towards the center of the screen.',
              })
            } else if (faceWidth > 0.45) {
              setStatus({
                label: 'Face detected · Too close?',
                color: 'yellow',
                tip: 'You may be close to the camera. Sit back a little.',
              })
            } else {
              setStatus({
                label: 'Good position',
                color: 'green',
                tip: 'Your face is centered and visible. Keep a comfortable posture.',
              })
            }
          } else {
            setFaceBox(null)

            setStatus({
              label: 'Face not detected',
              color: 'red',
              tip: 'Move into the camera frame and face the camera.',
            })
          }
        } catch (err) {
          console.error('Face detection failed:', err)

          setStatus({
            label: 'Detection error',
            color: 'red',
            tip: 'Face detection encountered an error. Try restarting the camera.',
          })
        }
      }

      frameRef.current = requestAnimationFrame(detect)
    }

    detect()

    return () => {
      active = false

      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current)
      }
    }
  }, [cameraOn])

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
      detectorRef.current?.close()

      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current)
      }
    }
  }, [])

  return (
    <main className="camera-check">
      <header className="camera-header">
        <button type="button" onClick={onBack}>
          ← Back
        </button>

        <h2>Amber Camera Check</h2>
      </header>

      <section className="camera-card">
        <p className="camera-description">
          Amber detects your face position and provides screen comfort guidance.
        </p>

        <div className="camera-preview">
          <video ref={videoRef} autoPlay playsInline muted />

          {cameraOn && faceBox && (
            <div
              className={`face-box ${status.color}`}
              style={{
                left: `${faceBox.left}%`,
                top: `${faceBox.top}%`,
                width: `${faceBox.width}%`,
                height: `${faceBox.height}%`,
              }}
            />
          )}

          {!cameraOn && (
            <div className="camera-placeholder">
              <span>📷</span>
              <p>Camera preview will appear here</p>
            </div>
          )}
        </div>

        {error && <p className="camera-error">{error}</p>}

        <div className={`camera-status ${status.color}`}>
          <span className="status-dot" />
          <strong>{status.label}</strong>
          <p>{status.tip}</p>
        </div>

        <div className="camera-actions">
          {!cameraOn ? (
            <button
              type="button"
              onClick={startCamera}
              disabled={loading}
            >
              {loading ? 'Loading Detection...' : 'Start Camera'}
            </button>
          ) : (
            <button type="button" onClick={stopCamera}>
              Stop Camera
            </button>
          )}

          <button
            type="button"
            className="camera-back"
            onClick={onBack}
          >
            Back to Home
          </button>
        </div>

        <div className="camera-tip">
          <h3>Posture Tip</h3>
          <p>
            Keep your screen near eye level, sit comfortably,
            and take regular breaks.
          </p>
        </div>

        <p className="camera-note">
          Face detection runs in your browser. Distance is only an
          approximate estimate based on face size, not an exact measurement.
          Amber does not diagnose eye strain or medical conditions.
        </p>
      </section>
    </main>
  )
}
