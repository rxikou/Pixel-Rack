import { useRef } from 'react'
import PropTypes from 'prop-types'

const MIN_SIZE = 0.08

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

/**
 * Drag-to-frame crop box. The crop is stored as fractions of the image (0-1),
 * so it is correct at any preview size and maps straight onto real pixels.
 * Controlled on purpose: the parent owns the crop, so there is no internal
 * copy to fall out of step with the selected photo.
 */
function ImageCropper({ src, crop, onChange }) {
  const frameRef = useRef(null)
  const dragRef = useRef(null)

  function pointerFraction(e) {
    const rect = frameRef.current.getBoundingClientRect()
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    }
  }

  function startDrag(mode, e) {
    e.preventDefault()
    e.stopPropagation()
    const p = pointerFraction(e)
    dragRef.current = { mode, startX: p.x, startY: p.y, crop }
    frameRef.current.setPointerCapture?.(e.pointerId)
  }

  function onPointerMove(e) {
    const drag = dragRef.current
    if (!drag) return
    const p = pointerFraction(e)
    const dx = p.x - drag.startX
    const dy = p.y - drag.startY

    if (drag.mode === 'move') {
      onChange({
        ...drag.crop,
        x: clamp(drag.crop.x + dx, 0, 1 - drag.crop.w),
        y: clamp(drag.crop.y + dy, 0, 1 - drag.crop.h),
      })
    } else {
      onChange({
        ...drag.crop,
        w: clamp(drag.crop.w + dx, MIN_SIZE, 1 - drag.crop.x),
        h: clamp(drag.crop.h + dy, MIN_SIZE, 1 - drag.crop.y),
      })
    }
  }

  function endDrag() {
    dragRef.current = null
  }

  // Arrow keys nudge the box, with Shift they resize it, so framing does not
  // depend on a pointer.
  function onKeyDown(e) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!step) return
    e.preventDefault()
    const [dx, dy] = step.map((n) => n * 0.02)
    if (e.shiftKey) {
      onChange({
        ...crop,
        w: clamp(crop.w + dx, MIN_SIZE, 1 - crop.x),
        h: clamp(crop.h + dy, MIN_SIZE, 1 - crop.y),
      })
    } else {
      onChange({
        ...crop,
        x: clamp(crop.x + dx, 0, 1 - crop.w),
        y: clamp(crop.y + dy, 0, 1 - crop.h),
      })
    }
  }

  const pct = (n) => `${n * 100}%`

  return (
    <div className="flex justify-center bg-night-950">
      <div
        ref={frameRef}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="relative touch-none select-none overflow-hidden"
      >
        <img
          src={src}
          alt="Your photo"
          draggable={false}
          className="block max-h-64 w-auto max-w-full"
        />

        <div
          role="group"
          tabIndex={0}
          aria-label="Crop box. Arrow keys move it, Shift plus arrow keys resize it."
          onPointerDown={(e) => startDrag('move', e)}
          onKeyDown={onKeyDown}
          style={{
            left: pct(crop.x),
            top: pct(crop.y),
            width: pct(crop.w),
            height: pct(crop.h),
            // One huge shadow dims everything outside the box.
            boxShadow: '0 0 0 9999px rgb(5 7 13 / 0.72)',
          }}
          className="absolute cursor-move touch-none border-2 border-rack"
        >
          {/* corner ticks, viewfinder style */}
          {['left-0 top-0', 'right-0 top-0', 'bottom-0 left-0'].map((corner) => (
            <span key={corner} className={`pointer-events-none absolute h-2 w-2 bg-rack ${corner}`} />
          ))}
          <span
            onPointerDown={(e) => startDrag('resize', e)}
            className="absolute -bottom-2.5 -right-2.5 h-6 w-6 cursor-se-resize touch-none border-[3px] border-ink bg-rack sm:h-5 sm:w-5"
          />
        </div>
      </div>
    </div>
  )
}

ImageCropper.propTypes = {
  src: PropTypes.string.isRequired,
  crop: PropTypes.shape({
    x: PropTypes.number.isRequired,
    y: PropTypes.number.isRequired,
    w: PropTypes.number.isRequired,
    h: PropTypes.number.isRequired,
  }).isRequired,
  onChange: PropTypes.func.isRequired,
}

export default ImageCropper
