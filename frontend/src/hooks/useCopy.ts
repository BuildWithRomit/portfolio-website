import { useEffect, useRef, useState } from 'react'

/**
 * Copy text to the clipboard and report it for `ms` milliseconds, for a
 * "Copied" confirmation. Falls back to a hidden textarea where the async
 * Clipboard API is unavailable.
 */
export function useCopy(ms = 1800): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  const copy = (text: string) => {
    const done = () => {
      setCopied(true)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), ms)
    }
    const fallback = () => {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try {
        if (document.execCommand('copy')) done()
      } finally {
        ta.remove()
      }
    }
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, fallback)
    else fallback()
  }

  return [copied, copy]
}
