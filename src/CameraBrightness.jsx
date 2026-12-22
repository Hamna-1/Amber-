
import { useRef, useState, useEffect } from 'react'

export default function CameraBrightness() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [active, setActive] = useState(false)
  const [brightness, setBrightness] = useState(null)
  const [message, setMessage] = useState(
    'Camera is off. Start only if you want to check brightness.'
  )
  const [error, setError] = useState('')

  async function startCamera() {
    setError('')

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      })

      streamRef.current = stream
      videoRef.current.srcObject = stream
      await videoRef.current.play()

      setActive(true)
      setMessage('Camera is active locally. Press Check Brightness.')
    } catch {
      setError('Camera permission denied or camera unavailable.')
    }
  }

  function checkBrightness() {
    const video = videoRef.current

    if (!video || !video.videoWidth) {
      setError('Camera is not ready yet.')
      return
    }

    const canvas = document.createElement('canvas')
    canvas.width = 64
    canvas.height = 48

    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    const pixels = ctx.getImageData(
      0, 0, canvas.width, canvas.height
    ).data

    let total = 0

    for (let i = 0; i < pixels.length; i += 4) {
      total += (
        pixels[i] * 0.299 +
        pixels[i + 1] * 0.587 +
        pixels[i + 2] * 0.114
      )
    }

    const value = Math.round(
      total / (pixels.length / 4)
    )

    setBrightness(value)

    if (value < 70) {
      setMessage('Low brightness detected. Consider improving room lighting.')
    } else if (value > 190) {
      setMessage('Bright environment detected. Check for screen glare.')
    } else {
      setMessage('Brightness looks moderate. Keep your environment comfortable.')
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null

    setActive(false)
    setBrightness(null)
    setMessage('Camera stopped.')
  }

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  return (
    <section className="camera-brightness">
      <h2>Camera Brightness Check</h2>

      <p>
        Optionally estimate ambient brightness using your camera.
        No image is uploaded or stored.
      </p>

      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{
          width: '100%',
          maxWidth: 320,
          borderRadius: 16,
          display: active ? 'block' : 'none',
        }}
      />

      {!active && (
        <button type="button" onClick={startCamera}>
          Enable Camera
        </button>
      )}

      {active && (
        <>
          <button type="button" onClick={checkBrightness}>
            Check Brightness
          </button>

          <button type="button" onClick={stopCamera}>
            Stop Camera
          </button>
        </>
      )}

      {brightness !== null && (
        <p>Brightness estimate: {brightness}/255</p>
      )}

      <p>{message}</p>

      {error && <p role="alert">{error}</p>}

      <small>
        Camera access requires your permission. Processing stays
        in this browser. This estimate is a comfort aid, not a
        medical measurement.
      </small>
    </section>
  )
}
