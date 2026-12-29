import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'

const ToastContext = createContext(null)

const TONES = {
  info: 'bg-night-700 text-fg',
  success: 'bg-mint text-ink',
  error: 'bg-danger text-fg',
}

const LIFETIME_MS = 4200

/** Short, self-dismissing status messages, announced to screen readers. */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(1)

  const toast = useCallback((message, tone = 'info') => {
    const id = nextId.current
    nextId.current += 1
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, LIFETIME_MS)
  }, [])

  const value = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-3 md:bottom-6"
      >
        {toasts.map((t) => (
          <p
            key={t.id}
            className={`animate-toast-in pointer-events-auto max-w-md border-[3px] border-ink px-4 py-2 text-sm font-medium shadow-[0_4px_0_var(--color-ink)] ${TONES[t.tone] ?? TONES.info}`}
          >
            {t.message}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

ToastProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx.toast
}
