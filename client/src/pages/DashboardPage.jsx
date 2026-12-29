import { useMemo, useState } from 'react'
import Button from '../components/Button'
import Rack from '../components/Rack'
import PixelCar from '../components/PixelCar'
import PixelLoader from '../components/PixelLoader'
import SceneCard from '../components/SceneCard'
import CarDetailModal from '../components/CarDetailModal'
import { useAuth } from '../context/AuthContext'
import { useCollection } from '../context/CollectionContext'
import { usePixelator } from '../context/PixelatorContext'
import { resetDemo } from '../api/localStore'
import { SCENES } from '../data/environments'
import rackIcon from '../assets/icons/rack.png'

const UNSORTED = 'Uncategorized'
const seriesOf = (car) => car.series || UNSORTED

const SORTS = [
  { id: 'shelf', label: 'By shelf' },
  { id: 'name', label: 'A to Z' },
  { id: 'newest', label: 'Newest' },
]

const pill = (active) =>
  `cursor-pointer border-2 border-ink px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
    active ? 'bg-rack text-ink' : 'bg-night-800 text-fg-muted hover:bg-night-700 hover:text-fg'
  }`

function DashboardPage() {
  const { user } = useAuth()
  const { cars, isLoading, error, reload } = useCollection()
  const pixelator = usePixelator()
  const [sort, setSort] = useState('shelf')
  const [seriesFilter, setSeriesFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(null)

  const seriesOptions = useMemo(() => [...new Set(cars.map(seriesOf))], [cars])
  // A filter can outlive its series (the last car in it was renamed or
  // removed); fall back to everything rather than to an empty rack.
  const activeSeries = seriesOptions.includes(seriesFilter) ? seriesFilter : 'all'

  const shelves = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const visible = cars.filter(
      (car) =>
        (activeSeries === 'all' || seriesOf(car) === activeSeries) &&
        (!needle || car.name.toLowerCase().includes(needle)),
    )

    if (sort === 'name') {
      return [{ label: 'A to Z', cars: [...visible].sort((a, b) => a.name.localeCompare(b.name)) }]
    }
    if (sort === 'newest') {
      return [
        {
          label: 'Latest arrivals',
          cars: [...visible].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
        },
      ]
    }

    const groups = new Map()
    for (const car of visible) {
      const key = seriesOf(car)
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(car)
    }
    return [...groups].map(([label, groupCars]) => ({ label, cars: groupCars }))
  }, [cars, sort, activeSeries, query])

  const visibleCount = shelves.reduce((sum, shelf) => sum + shelf.cars.length, 0)
  // Looked up by id each render, so an edit made in the modal shows in it.
  const selectedCar = cars.find((car) => car.id === selectedId) ?? null
  const isFiltering = activeSeries !== 'all' || query.trim() !== ''

  const emptyState =
    cars.length === 0 ? (
      <div className="flex flex-col items-center gap-4 text-center">
        <PixelCar color="#7384ab" body="coupe" className="h-14 w-36 opacity-50" />
        <div>
          <p className="px-title text-3xl text-fg">Your rack is empty</p>
          <p className="mx-auto mt-2 max-w-xs text-sm text-fg-muted">
            Photograph a die-cast car and it will be parked here as a pixel sprite.
          </p>
        </div>
        <Button variant="sun" onClick={pixelator.open}>
          Add your first car
        </Button>
      </div>
    ) : (
      <p className="text-center text-sm text-fg-muted">No cars match that search.</p>
    )

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-3 py-6 sm:px-6 sm:py-8">
      <header className="animate-rise-in flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="px-eyebrow">
            {user.isGuest ? 'Demo collection' : `${user.name ?? 'Your'} collection`}
          </p>
          <h1 className="px-title mt-1 text-5xl text-fg sm:text-6xl">
            My <span className="text-rack">Rack</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <dl className="px-inset flex items-center gap-4 px-3 py-2">
            <div className="flex items-center gap-2">
              <PixelCar color="#38bdf8" body="coupe" className="h-4 w-9" />
              <dt className="sr-only">Cars</dt>
              <dd className="font-pixel text-2xl leading-none text-fg">{cars.length}</dd>
            </div>
            <span aria-hidden="true" className="h-5 w-0.5 bg-night-600" />
            <div className="flex items-center gap-2">
              <img src={rackIcon} alt="" width={20} height={20} className="pixelated h-5 w-5" />
              <dt className="sr-only">Shelves</dt>
              <dd className="font-pixel text-2xl leading-none text-fg">{seriesOptions.length}</dd>
            </div>
          </dl>
          <Button variant="sun" onClick={pixelator.open}>
            Add a car
          </Button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 border-[3px] border-ink bg-danger px-3 py-2 text-sm text-fg"
        >
          {error}
          <Button size="sm" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      {cars.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <label className="relative block w-full sm:w-56">
            <span className="sr-only">Search cars by name</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cars"
              className="px-input py-1.5 text-sm"
            />
          </label>

          <div role="group" aria-label="Sort" className="flex flex-wrap gap-1.5">
            {SORTS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={sort === option.id}
                onClick={() => setSort(option.id)}
                className={pill(sort === option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>

          {seriesOptions.length > 1 && (
            <div role="group" aria-label="Filter by series" className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={activeSeries === 'all'}
                onClick={() => setSeriesFilter('all')}
                className={pill(activeSeries === 'all')}
              >
                All
              </button>
              {seriesOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={activeSeries === option}
                  onClick={() => setSeriesFilter(option)}
                  className={pill(activeSeries === option)}
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {isFiltering && (
            <p aria-live="polite" className="text-xs text-fg-dim">
              Showing {visibleCount} of {cars.length}
            </p>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="px-panel">
          <PixelLoader label="Stocking the shelves" />
        </div>
      ) : (
        <Rack shelves={shelves} onSelect={(car) => setSelectedId(car.id)} empty={emptyState} />
      )}

      <section aria-labelledby="scenes-heading" className="mt-4">
        <p className="px-eyebrow">Beyond the shelf</p>
        <h2 id="scenes-heading" className="px-title mt-1 text-4xl text-fg">
          Take them out
        </h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          {SCENES.map((scene) => (
            <SceneCard key={scene.id} scene={scene} />
          ))}
        </div>
      </section>

      {user.isGuest && (
        <p className="text-center text-xs text-fg-dim">
          Made a mess of the demo?{' '}
          <button
            type="button"
            onClick={() => {
              resetDemo()
              reload()
            }}
            className="cursor-pointer font-semibold text-pixel hover:underline"
          >
            Reset it
          </button>{' '}
          to the starter collection.
        </p>
      )}

      {selectedCar && (
        <CarDetailModal
          key={selectedCar.id}
          car={selectedCar}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  )
}

export default DashboardPage
