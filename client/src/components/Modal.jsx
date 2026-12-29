import { useEffect, useId, useRef } from 'react'
import PropTypes from 'prop-types'

/**
 * A dialog built on the native <dialog> element, which supplies the focus
 * trap, Escape handling and inert background that a hand-rolled overlay has
 * to fake. Mount it to open it, unmount it to close it.
 */
function Modal({ title, onClose, children, footer, width = '36rem' }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  // A click on the backdrop lands on the dialog element itself, outside the
  // panel's box.
  function handlePointerDown(e) {
    if (e.target !== ref.current) return
    const box = ref.current.getBoundingClientRect()
    const outside =
      e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom
    if (outside) onClose()
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="px-dialog"
      style={{ '--dialog-width': width }}
      onPointerDown={handlePointerDown}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
    >
      <div className="px-panel flex max-h-[min(100dvh-1.5rem,46rem)] flex-col">
        <header className="flex items-center justify-between gap-3 bg-night-700 py-2 pl-4 pr-2">
          <h2 id={titleId} className="px-title text-2xl text-fg sm:text-3xl">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center font-pixel text-3xl leading-none text-fg-muted hover:text-rack"
          >
            &times;
          </button>
        </header>
        <div className="px-stripe shrink-0" />
        <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
        {footer && (
          <footer className="shrink-0 border-t-[3px] border-ink bg-night-900 p-3">{footer}</footer>
        )}
      </div>
    </dialog>
  )
}

Modal.propTypes = {
  title: PropTypes.node.isRequired,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
  footer: PropTypes.node,
  width: PropTypes.string,
}

export default Modal
