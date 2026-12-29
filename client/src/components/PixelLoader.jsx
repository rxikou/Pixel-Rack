import PropTypes from 'prop-types'
import PixelCar from './PixelCar'

/** The app's one loading state: a car idling on a moving road. */
function PixelLoader({ label = 'Loading', className }) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center gap-3 py-14 ${className ?? ''}`}
    >
      <div className="relative h-12 w-44 overflow-hidden">
        <div className="absolute inset-x-0 bottom-1.5 flex justify-center">
          <PixelCar color="#ffd214" body="racer" className="animate-idle h-8 w-20" />
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-1"
          style={{
            background:
              'repeating-linear-gradient(90deg, var(--color-fg-dim) 0 24px, transparent 24px 48px)',
            animation: 'road-dash 420ms linear infinite',
          }}
        />
      </div>
      <p className="font-pixel text-2xl uppercase tracking-wider text-fg-muted">
        {label}
        <span aria-hidden="true" className="animate-caret">
          _
        </span>
      </p>
    </div>
  )
}

PixelLoader.propTypes = {
  label: PropTypes.string,
  className: PropTypes.string,
}

export default PixelLoader
