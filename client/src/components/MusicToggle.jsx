import PropTypes from 'prop-types'
import { useMusic } from '../context/MusicContext'

const BARS = [0, 1, 2, 3]

/** Play / pause for the theme track, drawn as a little equaliser. */
function MusicToggle({ className }) {
  const { isPlaying, toggle } = useMusic()

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? 'Pause the theme music' : 'Play the theme music'}
      title={isPlaying ? 'Music on' : 'Music off'}
      className={`px-inset flex h-10 w-10 shrink-0 cursor-pointer items-end justify-center gap-[3px] pb-2.5 hover:brightness-125 ${className ?? ''}`}
    >
      {BARS.map((bar) => (
        <span
          key={bar}
          className={`w-[3px] origin-bottom ${isPlaying ? 'bg-rack' : 'bg-fg-dim'}`}
          style={{
            height: isPlaying ? 14 : [4, 7, 5, 3][bar],
            animation: isPlaying
              ? `glow-pulse ${520 + bar * 130}ms steps(3) ${bar * 90}ms infinite`
              : undefined,
            transform: isPlaying ? `scaleY(${[0.5, 1, 0.7, 0.4][bar]})` : undefined,
          }}
        />
      ))}
    </button>
  )
}

MusicToggle.propTypes = {
  className: PropTypes.string,
}

export default MusicToggle
