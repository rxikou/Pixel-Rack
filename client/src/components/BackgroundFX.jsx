// The sky behind every page: the same night-into-sunset the hero painting
// shows, reduced to a gradient and a field of pixel stars. Positions are
// fixed, not random, so the sky is identical on every render and visit.
const STARS = [
  [4, 8, 2], [11, 22, 1], [17, 5, 1], [23, 31, 2], [29, 14, 1], [34, 44, 1],
  [39, 9, 2], [45, 27, 1], [51, 4, 1], [56, 36, 2], [62, 17, 1], [67, 48, 1],
  [72, 7, 2], [78, 29, 1], [83, 12, 1], [88, 40, 2], [93, 20, 1], [97, 6, 1],
  [8, 52, 1], [20, 61, 1], [32, 68, 2], [47, 58, 1], [59, 66, 1], [70, 60, 2],
  [81, 70, 1], [91, 57, 1], [14, 78, 1], [42, 82, 1], [64, 86, 1], [86, 84, 1],
]

function BackgroundFX() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-night-900"
      style={{
        backgroundImage: [
          'radial-gradient(120% 55% at 50% 112%, rgb(244 114 182 / 0.2), rgb(255 122 61 / 0.09) 42%, transparent 72%)',
          'radial-gradient(60% 40% at 12% -8%, rgb(56 189 248 / 0.12), transparent 70%)',
          'linear-gradient(to bottom, var(--color-night-950), var(--color-night-900) 55%, #141534)',
        ].join(','),
      }}
    >
      {STARS.map(([left, top, size], i) => (
        <span
          key={`${left}-${top}`}
          className="animate-twinkle absolute bg-fg"
          style={{
            left: `${left}%`,
            top: `${top}%`,
            width: size,
            height: size,
            animationDelay: `${-(i % 7) * 0.6}s`,
            animationDuration: `${3 + (i % 4)}s`,
          }}
        />
      ))}
    </div>
  )
}

export default BackgroundFX
