import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'

// Colour carries meaning, the same way everywhere: yellow is the main thing
// to do on a screen, cyan a secondary route, mint a confirmation, red a
// destructive step, and the two dark skins are quiet alternatives.
const VARIANTS = {
  sun: 'px-btn-sun',
  pixel: 'px-btn-pixel',
  mint: 'px-btn-mint',
  danger: 'px-btn-danger',
  ghost: 'px-btn-ghost',
  plain: '',
}

const SIZES = {
  sm: 'px-3 py-1.5 text-lg',
  md: 'px-4 py-2 text-xl',
  lg: 'px-6 py-3 text-2xl sm:px-8 sm:text-3xl',
}

/** The one button. Give it `to` and it renders a router link instead. */
function Button({ variant = 'plain', size = 'md', to, className, children, ...props }) {
  const classes = `px-btn ${VARIANTS[variant]} ${SIZES[size]} ${className ?? ''}`

  if (to) {
    return (
      <Link to={to} viewTransition className={classes} {...props}>
        {children}
      </Link>
    )
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  )
}

Button.propTypes = {
  variant: PropTypes.oneOf(Object.keys(VARIANTS)),
  size: PropTypes.oneOf(Object.keys(SIZES)),
  to: PropTypes.string,
  className: PropTypes.string,
  children: PropTypes.node.isRequired,
}

export default Button
