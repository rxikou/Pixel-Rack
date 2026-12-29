import { useId } from 'react'
import PropTypes from 'prop-types'

/** A labelled text input. Every field in the app gets a real label. */
function Field({ label, hint, error, className, ...inputProps }) {
  const id = useId()
  const noteId = `${id}-note`
  const note = error || hint

  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ''}`}>
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={note ? noteId : undefined}
        className="px-input"
        {...inputProps}
      />
      {note && (
        <p id={noteId} className={`text-xs ${error ? 'text-danger' : 'text-fg-dim'}`}>
          {note}
        </p>
      )}
    </div>
  )
}

Field.propTypes = {
  label: PropTypes.string.isRequired,
  hint: PropTypes.string,
  error: PropTypes.string,
  className: PropTypes.string,
}

export default Field
