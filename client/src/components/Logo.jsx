import PropTypes from 'prop-types'
import logo320 from '../assets/art/logo-320.webp'
import logo640 from '../assets/art/logo-640.webp'

// The wordmark at the two sizes it is ever drawn at. The browser picks one
// from `sizes`, so the navbar loads 13 kB rather than the full-size artwork.
function Logo({ className, sizes = '200px', priority = false }) {
  return (
    <img
      src={logo320}
      srcSet={`${logo320} 320w, ${logo640} 640w`}
      sizes={sizes}
      width={640}
      height={115}
      alt="PixelRack"
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      className={`pixelated h-auto ${className ?? ''}`}
    />
  )
}

Logo.propTypes = {
  className: PropTypes.string,
  sizes: PropTypes.string,
  priority: PropTypes.bool,
}

export default Logo
