import { useState } from 'react'
import PropTypes from 'prop-types'
import PixelCar from './PixelCar'
import { spriteBodyFor, spriteColorFor } from '../utils/spriteColor'

/**
 * A car's sprite, falling back to a built-in pixel car.
 *
 * Two ways the sprite can be absent, and both land on the same fallback: the
 * car has no pixelImageUrl, or it has one that no longer resolves. Without
 * the onError branch the second case renders as a broken image icon.
 */
function CarSprite({ car, className, alt }) {
  const [failedUrl, setFailedUrl] = useState(null)
  const showImage = Boolean(car.pixelImageUrl) && failedUrl !== car.pixelImageUrl

  if (!showImage) {
    return (
      <PixelCar
        color={car.color ?? spriteColorFor(car.id)}
        body={car.body ?? spriteBodyFor(car.id)}
        title={alt}
        className={className}
      />
    )
  }

  return (
    <img
      src={car.pixelImageUrl}
      alt={alt ?? ''}
      decoding="async"
      draggable={false}
      onError={() => setFailedUrl(car.pixelImageUrl)}
      className={`pixelated object-contain object-bottom ${className ?? ''}`}
    />
  )
}

CarSprite.propTypes = {
  car: PropTypes.shape({
    id: PropTypes.string.isRequired,
    color: PropTypes.string,
    body: PropTypes.string,
    pixelImageUrl: PropTypes.string,
  }).isRequired,
  className: PropTypes.string,
  alt: PropTypes.string,
}

export default CarSprite
