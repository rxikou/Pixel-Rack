import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import PropTypes from 'prop-types'
import Button from '../components/Button'
import CarSprite from '../components/CarSprite'
import CarPickerModal from '../components/CarPickerModal'
import PixelLoader from '../components/PixelLoader'
import SceneFX from '../components/SceneFX'
import { fetchPlacements, setPlacement } from '../api/cars'
import { useCollection } from '../context/CollectionContext'
import { usePixelator } from '../context/PixelatorContext'
import { useToast } from '../context/ToastContext'
import { SCENES, environmentById } from '../data/environments'

// Tints a sprite towards the scene's lighting and grounds it with a shadow,
// so a car looks parked in the painting rather than pasted on top of it.
const CAR_FILTERS = {
  garage:
    'brightness(0.95) contrast(1.06) saturate(1.1) sepia(0.12) hue-rotate(345deg) drop-shadow(0 4px 5px rgb(0 0 0 / 0.85))',
  konbini:
    'brightness(0.96) contrast(1.08) saturate(1.15) sepia(0.08) hue-rotate(350deg) drop-shadow(0 4px 5px rgb(0 0 0 / 0.85))',
}

const EFFECT_MS = 1400

function WashEffect() {
  return (
    <>
      <span className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="animate-shine-across absolute inset-y-0 w-1/3 bg-white/50" />
      </span>
      {[8, 26, 44, 62, 80].map((x, i) => (
        <span
          key={x}
          className="animate-bubble-rise pointer-events-none absolute bottom-[10%] h-[14%] w-[6%] border-2 border-white/80 bg-sky-200/60"
          style={{ left: `${x}%`, animationDelay: `${i * 110}ms` }}
        />
      ))}
    </>
  )
}

function SparkleEffect({ flipX }) {
  return (
    <>
      {/* headlights flash twice, on whichever end the car is facing */}
      <span
        className="animate-headlight pointer-events-none absolute top-[38%] h-[46%] w-[60%]"
        style={{
          [flipX ? 'right' : 'left']: '78%',
          background: `linear-gradient(${flipX ? 'to left' : 'to right'}, rgb(254 240 138 / 0.75), transparent)`,
          clipPath: flipX
            ? 'polygon(100% 35%, 0 0, 0 100%, 100% 65%)'
            : 'polygon(0 35%, 100% 0, 100% 100%, 0 65%)',
        }}
      />
      {[
        [14, 8],
        [68, 2],
        [44, 54],
        [86, 40],
      ].map(([x, y], i) => (
        <span
          key={`${x}-${y}`}
          className="animate-sparkle-pop pointer-events-none absolute font-pixel text-2xl leading-none text-rack"
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 140}ms` }}
        >
          +
        </span>
      ))}
    </>
  )
}
SparkleEffect.propTypes = { flipX: PropTypes.bool }

function SceneView({ scene }) {
  const { cars } = useCollection()
  const pixelator = usePixelator()
  const toast = useToast()
  const [placements, setPlacements] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [pickingSlot, setPickingSlot] = useState(null)
  const [activeEffect, setActiveEffect] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetchPlacements(scene.id)
      .then((data) => {
        if (!cancelled) setPlacements(data.placements)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [scene.id])

  // Prefer the collection's copy of a car, so a rename made elsewhere shows
  // here too, and a car deleted elsewhere drops out of its bay.
  const carInSlot = (index) => {
    const placed = placements.find((p) => p.slotIndex === index)?.car
    if (!placed) return null
    return cars.find((car) => car.id === placed.id) ?? placed
  }
  const placedCarIds = placements.map((p) => p.car.id)
  const filledCount = scene.slotPositions.filter((_, i) => carInSlot(i)).length

  async function place(carId) {
    const slot = pickingSlot
    setPickingSlot(null)
    try {
      await setPlacement(scene.id, slot, carId)
      const data = await fetchPlacements(scene.id)
      setPlacements(data.placements)
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  function playEffect(slotIndex) {
    setActiveEffect(slotIndex)
    setTimeout(() => setActiveEffect((current) => (current === slotIndex ? null : current)), EFFECT_MS)
  }

  const verb = scene.effect === 'wash' ? 'wash it' : 'flash its lights'

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-3 py-6 sm:px-6 sm:py-8">
      <header className="animate-rise-in flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="px-eyebrow">Scene</p>
          <h1 className="px-title mt-1 text-5xl text-fg sm:text-6xl">{scene.name}</h1>
          <p className="mt-2 max-w-xl text-sm text-fg-muted">{scene.blurb}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-chip bg-pixel text-ink">
            {filledCount} / {scene.slots} parked
          </span>
          {SCENES.filter((other) => other.id !== scene.id).map((other) => (
            <Button key={other.id} to={other.route} variant="ghost" size="sm">
              {other.name} &gt;&gt;
            </Button>
          ))}
        </div>
      </header>

      {error && (
        <p role="alert" className="border-[3px] border-ink bg-danger px-3 py-2 text-sm text-fg">
          {error}
        </p>
      )}

      <div className="px-panel animate-fade-in p-1.5 sm:p-2">
        <div className="relative aspect-[16/9] w-full overflow-hidden border-[3px] border-ink bg-night-950">
          <img
            src={scene.art.large}
            srcSet={`${scene.art.small} 640w, ${scene.art.large} ${scene.art.width}w`}
            sizes="(min-width: 1152px) 1100px, 96vw"
            width={scene.art.width}
            height={scene.art.height}
            alt=""
            fetchPriority="high"
            className="pixelated absolute inset-0 h-full w-full object-cover"
          />
          <SceneFX environmentId={scene.id} />

          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-night-950/60">
              <PixelLoader label="Opening up" className="py-0" />
            </div>
          ) : (
            scene.slotPositions.map((pos, i) => {
              const car = carInSlot(i)
              const flipX = Boolean(pos.flipX)
              return (
                <div
                  key={i}
                  className="group absolute"
                  style={{ left: pos.left, top: pos.top, width: pos.width, height: pos.height }}
                >
                  {car ? (
                    <>
                      <button
                        type="button"
                        onClick={() => playEffect(i)}
                        aria-label={`${car.name}. Press to ${verb}`}
                        title={car.name}
                        className="relative h-full w-full cursor-pointer"
                      >
                        {/* keyed by car, so a newly placed car drives in */}
                        <div
                          key={car.id}
                          className="animate-drive-in h-full w-full"
                          style={{ '--from': flipX ? '160%' : '-160%' }}
                        >
                          <div
                            className="animate-idle h-full w-full"
                            style={{
                              filter: CAR_FILTERS[scene.id],
                              animationDelay: `${i * -230}ms`,
                            }}
                          >
                            <div className="h-full w-full" style={flipX ? { transform: 'scaleX(-1)' } : undefined}>
                              <CarSprite car={car} className="h-full w-full" />
                            </div>
                          </div>
                        </div>

                        {activeEffect === i && scene.effect === 'wash' && <WashEffect />}
                        {activeEffect === i && scene.effect === 'sparkle' && (
                          <SparkleEffect flipX={flipX} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setPickingSlot(i)}
                        aria-label={`Change the car in bay ${i + 1}`}
                        className="px-btn px-btn-sun absolute -top-2 right-0 z-10 px-2 py-1 text-base sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
                      >
                        Swap
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPickingSlot(i)}
                      aria-label={`Park a car in bay ${i + 1}`}
                      className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 border-[3px] border-dashed border-rack/70 bg-ink/45 text-rack transition-colors hover:bg-ink/25"
                    >
                      <span className="animate-glow font-pixel text-4xl leading-none sm:text-5xl">+</span>
                      <span className="hidden text-[10px] font-semibold uppercase tracking-wider sm:block">
                        Park a car
                      </span>
                    </button>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>

      <p className="text-xs leading-relaxed text-fg-dim">
        Press an empty bay to park a car. Press a parked car to {verb}, or use Swap to change it. A
        car can only be in one bay of a scene at a time.
      </p>

      {pickingSlot !== null && (
        <CarPickerModal
          cars={cars}
          placedCarIds={placedCarIds}
          slotNumber={pickingSlot + 1}
          canClear={Boolean(carInSlot(pickingSlot))}
          onPick={(car) => place(car.id)}
          onClear={() => place(null)}
          onAdd={() => {
            setPickingSlot(null)
            pixelator.open()
          }}
          onClose={() => setPickingSlot(null)}
        />
      )}
    </div>
  )
}

SceneView.propTypes = {
  scene: PropTypes.object.isRequired,
}

/** Both scene routes render this; the path says which scene to show. */
function ScenePage() {
  const { pathname } = useLocation()
  const scene = environmentById(pathname.split('/')[1])
  // Keyed so moving garage -> konbini starts from a clean slate.
  return <SceneView key={scene.id} scene={scene} />
}

export default ScenePage
