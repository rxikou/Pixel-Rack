import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'

/** A scene as a clickable postcard: its artwork, name and how many it holds. */
function SceneCard({ scene, className }) {
  return (
    <Link
      to={scene.route}
      viewTransition
      className={`px-panel group relative block overflow-hidden ${className ?? ''}`}
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <img
          src={scene.art.small}
          srcSet={`${scene.art.small} 640w, ${scene.art.large} ${scene.art.width}w`}
          sizes="(min-width: 768px) 480px, 92vw"
          width={scene.art.width}
          height={scene.art.height}
          alt=""
          loading="lazy"
          decoding="async"
          className="pixelated h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.07]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
        <span className="px-chip absolute right-2 top-2 bg-pixel text-ink">{scene.capacity}</span>

        <div className="absolute inset-x-3 bottom-3">
          <p className="px-title text-3xl text-fg">{scene.name}</p>
          <p className="mt-1 text-xs leading-relaxed text-fg-muted">{scene.blurb}</p>
        </div>
      </div>

      <span className="flex items-center justify-between bg-night-700 px-3 py-2 font-pixel text-xl uppercase tracking-wide text-fg group-hover:text-rack">
        Visit
        <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">
          &gt;&gt;
        </span>
      </span>
    </Link>
  )
}

SceneCard.propTypes = {
  scene: PropTypes.shape({
    route: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    blurb: PropTypes.string.isRequired,
    capacity: PropTypes.string.isRequired,
    art: PropTypes.object.isRequired,
  }).isRequired,
  className: PropTypes.string,
}

export default SceneCard
