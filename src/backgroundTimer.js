export function startBackgroundInterval(callback, intervalMs) {
  const code = `
    let id = null;
    self.onmessage = (e) => {
      if (e.data === 'start') {
        id = setInterval(() => self.postMessage('tick'), ${intervalMs});
      } else if (e.data === 'stop' && id) {
        clearInterval(id);
        id = null;
      }
    };
  `
  const blob = new Blob([code], { type: 'application/javascript' })
  const url = URL.createObjectURL(blob)
  const worker = new Worker(url)

  worker.onmessage = (e) => {
    if (e.data === 'tick') callback()
  }
  worker.postMessage('start')

  return () => {
    worker.postMessage('stop')
    worker.terminate()
    URL.revokeObjectURL(url)
  }
}
