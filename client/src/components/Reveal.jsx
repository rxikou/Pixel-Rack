import PropTypes from 'prop-types'
import { useReveal } from '../hooks/useReveal'

/** Wraps content so it eases into place the first time it is scrolled to. */
function Reveal({ as: Tag = 'div', delay = 0, className, children, ...props }) {
  const ref = useReveal()
  return (
    <Tag
      ref={ref}
      className={`reveal ${className ?? ''}`}
      style={delay ? { '--reveal-delay': `${delay}ms` } : undefined}
      {...props}
    >
      {children}
    </Tag>
  )
}

Reveal.propTypes = {
  as: PropTypes.elementType,
  delay: PropTypes.number,
  className: PropTypes.string,
  children: PropTypes.node.isRequired,
}

export default Reveal
