import React, { useEffect, useRef, useState } from 'react'

export default function useFeedback() {
  const [result, setResult] = useState(null)
  const request = useRef(0)
  const origin = useRef(null)

  useEffect(() => () => { request.current++ }, [])
  useEffect(() => {
    if (!result || result.error) return
    const timer = setTimeout(() => setResult(null), 3000)
    return () => clearTimeout(timer)
  }, [result])

  function notify(message, key, error = false) {
    request.current++
    if (error) origin.current = document.activeElement
    setResult(message ? { message, key, error, id: request.current } : null)
  }

  async function copy(value, key) {
    notify(null)
    const id = request.current
    try {
      await navigator.clipboard.writeText(value)
      if (id === request.current) notify('Copied to clipboard', key)
    } catch {
      if (id === request.current) notify('Copy failed. Check clipboard permissions and retry.', null, true)
    }
  }

  function download(name, content, type = 'text/css') {
    let url
    try {
      url = URL.createObjectURL(new Blob([content], { type }))
      const link = document.createElement('a')
      link.href = url
      link.download = name
      link.click()
      notify('Download started for ' + name)
    } catch {
      notify('Could not export ' + name + '. Please retry.', null, true)
    } finally {
      if (url) URL.revokeObjectURL(url)
    }
  }

  const status = (
    <div className="action-feedback" aria-live="polite" aria-atomic="true">
      {result && <span key={result.id}>{result.message}</span>}
      {result?.error && <button type="button" onClick={() => { notify(null); origin.current?.focus() }}>Dismiss</button>}
    </div>
  )
  return { copy, download, notify, status, key: result?.key }
}
