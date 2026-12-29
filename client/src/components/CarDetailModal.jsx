import { useId, useState } from 'react'
import PropTypes from 'prop-types'
import Modal from './Modal'
import Button from './Button'
import Field from './Field'
import CarSprite from './CarSprite'
import { useCollection } from '../context/CollectionContext'
import { useToast } from '../context/ToastContext'
import { SCENES } from '../data/environments'

/** One car up close: rename it, move it to another shelf, or let it go. */
function CarDetailModal({ car, onClose }) {
  const { cars, saveCar, removeCar } = useCollection()
  const toast = useToast()
  const seriesListId = useId()
  const [name, setName] = useState(car.name)
  const [series, setSeries] = useState(car.series ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [error, setError] = useState('')

  const seriesOptions = [...new Set(cars.map((c) => c.series).filter(Boolean))]
  const trimmedName = name.trim()
  const isDirty = trimmedName !== car.name || series.trim() !== (car.series ?? '')

  async function handleSave(e) {
    e.preventDefault()
    if (!trimmedName || !isDirty) return
    setIsSaving(true)
    setError('')
    try {
      await saveCar(car.id, { name: trimmedName, series: series.trim() })
      toast(`Saved ${trimmedName}`, 'success')
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete() {
    try {
      await removeCar(car.id)
      toast(`${car.name} left the rack`)
      onClose()
    } catch (err) {
      setError(err.message)
      setConfirmingDelete(false)
    }
  }

  return (
    <Modal title={car.name} onClose={onClose} width="30rem">
      {/* display plinth: slow light rays behind the car, like a shop window */}
      <div className="px-inset relative flex h-44 items-end justify-center overflow-hidden pb-6">
        <div
          aria-hidden="true"
          className="animate-spin-slow absolute left-1/2 top-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 opacity-40"
          style={{
            background:
              'repeating-conic-gradient(from 0deg, rgb(56 189 248 / 0.35) 0 9deg, transparent 9deg 24deg)',
            maskImage: 'radial-gradient(circle, black 10%, transparent 62%)',
          }}
        />
        <div className="absolute bottom-4 left-1/2 h-4 w-3/5 -translate-x-1/2 rounded-[50%] bg-black/70 blur-[2px]" />
        <CarSprite car={car} alt={car.name} className="animate-pop-in relative h-28 w-4/5" />
      </div>

      <form onSubmit={handleSave} className="mt-4 flex flex-col gap-3">
        {error && (
          <p role="alert" className="border-[3px] border-ink bg-danger px-3 py-2 text-sm text-fg">
            {error}
          </p>
        )}

        <Field
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          required
        />
        <Field
          label="Series"
          hint="Cars in the same series share a shelf."
          value={series}
          onChange={(e) => setSeries(e.target.value)}
          list={seriesListId}
          maxLength={60}
          placeholder="Uncategorized"
        />
        <datalist id={seriesListId}>
          {seriesOptions.map((option) => (
            <option key={option} value={option} />
          ))}
        </datalist>

        <Button
          type="submit"
          variant="sun"
          disabled={!isDirty || !trimmedName || isSaving}
          className="w-full"
        >
          {isSaving ? 'Saving...' : 'Save changes'}
        </Button>
      </form>

      <div className="mt-5 border-t-2 border-night-700 pt-4">
        <p className="px-eyebrow mb-2">Take it for a spin</p>
        <div className="flex flex-wrap gap-2">
          {SCENES.map((scene) => (
            <Button key={scene.id} to={scene.route} variant="ghost" size="sm" className="flex-1">
              {scene.name}
            </Button>
          ))}
        </div>
      </div>

      <div className="mt-5 border-t-2 border-night-700 pt-4">
        {confirmingDelete ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-fg-muted">
              Remove <span className="font-semibold text-fg">{car.name}</span> for good? It also
              leaves any scene it is parked in.
            </p>
            <div className="flex gap-2">
              <Button variant="danger" size="sm" onClick={handleDelete} className="flex-1">
                Yes, remove it
              </Button>
              <Button size="sm" onClick={() => setConfirmingDelete(false)} className="flex-1">
                Keep it
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-danger hover:underline"
          >
            Remove from collection
          </button>
        )}
      </div>
    </Modal>
  )
}

CarDetailModal.propTypes = {
  car: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    series: PropTypes.string,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
}

export default CarDetailModal
