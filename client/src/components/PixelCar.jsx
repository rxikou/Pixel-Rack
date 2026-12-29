import { useMemo } from 'react'
import PropTypes from 'prop-types'
import { BODIES, BODY_NAMES, SPRITE_WIDTH } from '../data/sprites'
import { spritePalette } from '../utils/spriteColor'

/**
 * One of the built-in pixel cars, drawn as crisp SVG rects so it stays sharp
 * at any size. Cars face right; pass `flip` to turn one around.
 */
function PixelCar({ color = '#38bdf8', body = 'coupe', accent, flip = false, title, className }) {
  const sprite = BODIES[body] ?? BODIES.coupe
  const palette = useMemo(() => spritePalette(color, accent), [color, accent])

  return (
    <svg
      viewBox={`0 0 ${SPRITE_WIDTH} ${sprite.height}`}
      preserveAspectRatio="xMidYMax meet"
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      className={className}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      {title && <title>{title}</title>}
      {sprite.runs.map((run) => (
        <rect
          key={`${run.x}-${run.y}`}
          x={run.x}
          y={run.y}
          width={run.width}
          height={1}
          fill={palette[run.char]}
        />
      ))}
    </svg>
  )
}

PixelCar.propTypes = {
  color: PropTypes.string,
  body: PropTypes.oneOf(BODY_NAMES),
  accent: PropTypes.string,
  flip: PropTypes.bool,
  title: PropTypes.string,
  className: PropTypes.string,
}

export default PixelCar
