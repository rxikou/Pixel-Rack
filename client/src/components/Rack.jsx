import PropTypes from 'prop-types'
import CarSprite from './CarSprite'

function ShelfCar({ car, index, onSelect }) {
  const inner = (
    <>
      {/* contact shadow: tight under a parked car, softer when it lifts */}
      <span className="pointer-events-none absolute bottom-[19px] left-1/2 h-2 w-[70%] -translate-x-1/2 rounded-[50%] bg-black/70 blur-[1.5px] transition-all duration-200 group-hover:w-[52%] group-hover:opacity-40 group-focus-visible:w-[52%] group-focus-visible:opacity-40" />

      <span
        className="animate-drop-in relative block w-full"
        // Cars land left to right, a beat apart, then the stagger stops
        // growing so a big rack is not still arriving seconds later.
        style={{ animationDelay: `${Math.min(index, 14) * 45}ms` }}
      >
        <CarSprite
          car={car}
          alt={car.name}
          className="h-14 w-full transition-transform duration-200 ease-out group-hover:-translate-y-2.5 group-focus-visible:-translate-y-2.5 sm:h-[4.75rem]"
        />
      </span>

      {/* shelf talker: the car's name on a paper tag pinned to the plank */}
      <span className="absolute bottom-[5px] left-1/2 max-w-[92%] -translate-x-1/2 truncate border border-ink bg-[#f4e6c4] px-1 text-[9px] font-semibold uppercase leading-[11px] tracking-wide text-ink">
        {car.name}
      </span>
    </>
  )

  const classes = 'group relative flex h-full w-full flex-col items-center justify-end px-1.5 pb-5'

  if (!onSelect) return <div className={classes}>{inner}</div>

  return (
    <button
      type="button"
      onClick={() => onSelect(car)}
      aria-label={`${car.name}${car.series ? `, ${car.series}` : ''}. Open details`}
      className={`${classes} cursor-pointer outline-offset-[-4px]`}
    >
      {inner}
    </button>
  )
}

ShelfCar.propTypes = {
  car: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  onSelect: PropTypes.func,
}

/**
 * The wooden rack. `shelves` is a list of { label, cars } groups, each drawn
 * as as many plank rows as its cars need. Leave out `onSelect` for a display
 * rack whose cars are not interactive.
 */
function Rack({ title = 'The Wooden Shelf', shelves, onSelect, empty }) {
  const filled = shelves.filter((shelf) => shelf.cars.length > 0)
  // Where each shelf's first car sits in the overall arrival order.
  const offsets = filled.map((_, i) =>
    filled.slice(0, i).reduce((count, shelf) => count + shelf.cars.length, 0),
  )

  return (
    <div className="border-[3px] border-ink shadow-[0_6px_0_var(--color-ink)]">
      {/* crown board with the rack's name burned into it */}
      <div className="flex items-center justify-between gap-3 border-b-[3px] border-ink bg-gradient-to-b from-wood-400 to-wood-600 px-3 py-2 shadow-[inset_0_3px_0_rgb(255_255_255/0.22),inset_0_-3px_0_rgb(0_0_0/0.3)]">
        <span aria-hidden="true" className="h-2 w-2 bg-wood-950/70" />
        <p className="px-title text-2xl text-[#ffe9bf] sm:text-3xl">{title}</p>
        <span aria-hidden="true" className="h-2 w-2 bg-wood-950/70" />
      </div>

      <div className="wood-grain relative px-3 pb-3 pt-1 sm:px-4">
        {/* upright posts */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-wood-950 via-wood-400 to-wood-800 sm:w-3" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-2.5 bg-gradient-to-r from-wood-800 via-wood-400 to-wood-950 sm:w-3" />

        {filled.length === 0 && <div className="px-2 py-10">{empty}</div>}

        {filled.map((shelf, shelfIndex) => {
          const start = offsets[shelfIndex]
          return (
            <section key={shelf.label} aria-label={`Shelf: ${shelf.label}`} className="relative pt-2">
              {/* brass label plate */}
              <h3 className="relative z-10 -mb-2 ml-1 inline-flex items-center gap-2 border-2 border-ink bg-gradient-to-b from-[#f5d36a] to-[#b8862b] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink shadow-[0_2px_0_var(--color-ink)]">
                <span className="font-pixel text-base leading-none">{shelfIndex + 1}</span>
                {shelf.label}
                <span className="font-normal opacity-70">{shelf.cars.length}</span>
              </h3>

              <ul className="shelf-grid">
                {shelf.cars.map((car, i) => (
                  <li key={car.id} className="min-w-0">
                    <ShelfCar car={car} index={start + i} onSelect={onSelect} />
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}

Rack.propTypes = {
  title: PropTypes.string,
  shelves: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      cars: PropTypes.array.isRequired,
    }),
  ).isRequired,
  onSelect: PropTypes.func,
  empty: PropTypes.node,
}

export default Rack
