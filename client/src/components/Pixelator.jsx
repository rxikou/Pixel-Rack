import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'
import Modal from './Modal'
import Button from './Button'
import Field from './Field'
import ImageCropper from './ImageCropper'
import { uploadCar, uploadSprite } from '../api/cars'
import { fetchConfig } from '../api/config'
import { useCollection } from '../context/CollectionContext'
import { pixelateToSprite, prepareUpload } from '../utils/pixelate'
import uploadIcon from '../assets/icons/upload.png'

const INITIAL_CROP = { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }
const MAX_FILE_MB = 20

// How long the scan plays on the free route. The work itself takes a few
// milliseconds; the pause is what lets the result land as a reveal.
const SCAN_MS = 1700
// The AI route typically answers in about fifteen seconds. The bar eases
// towards 96% over that time and jumps to 100% when the sprite arrives.
const AI_EXPECTED_MS = 15000

const STEPS = ['Photo', 'Frame', 'Pixelate']
const STEP_INDEX = { pick: 0, frame: 1, working: 2, done: 2 }

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function Stepper({ step }) {
  const current = STEP_INDEX[step]
  return (
    <ol className="mb-4 flex items-center gap-2">
      {STEPS.map((label, i) => (
        <li key={label} className="flex flex-1 items-center gap-2">
          <span
            aria-current={i === current ? 'step' : undefined}
            className={`flex flex-1 items-center gap-2 border-2 border-ink px-2 py-1 text-[11px] font-semibold uppercase tracking-wider ${
              i < current
                ? 'bg-mint text-ink'
                : i === current
                  ? 'bg-rack text-ink'
                  : 'bg-night-900 text-fg-dim'
            }`}
          >
            <span className="font-pixel text-lg leading-none">{i + 1}</span>
            {label}
          </span>
        </li>
      ))}
    </ol>
  )
}
Stepper.propTypes = { step: PropTypes.string.isRequired }

function ModeCard({ checked, disabled, onSelect, title, tag, tagClass, children }) {
  return (
    <label
      className={`flex flex-1 flex-col gap-1 border-[3px] p-3 ${
        disabled ? 'cursor-not-allowed opacity-55' : 'cursor-pointer'
      } ${checked ? 'border-rack bg-night-700' : 'border-ink bg-night-900 hover:bg-night-800'}`}
    >
      <input
        type="radio"
        name="pixelator-mode"
        checked={checked}
        disabled={disabled}
        onChange={onSelect}
        className="sr-only"
      />
      <span className="flex items-center justify-between gap-2">
        <span className="font-pixel text-2xl uppercase leading-none text-fg">{title}</span>
        <span className={`px-chip ${tagClass}`}>{tag}</span>
      </span>
      <span className="text-xs leading-relaxed text-fg-muted">{children}</span>
    </label>
  )
}
ModeCard.propTypes = {
  checked: PropTypes.bool.isRequired,
  disabled: PropTypes.bool,
  onSelect: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  tag: PropTypes.string.isRequired,
  tagClass: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
}

/**
 * The pixelator: photo in, sprite out, in three steps. There are two ways to
 * make the sprite. "Instant" runs in the browser and is free; "AI redraw"
 * sends the photo to the server, which is the only step in the whole app
 * that costs money, so it is offered only where a deployment has enabled it.
 */
function Pixelator({ onClose }) {
  const { cars, addCar } = useCollection()
  const navigate = useNavigate()
  const seriesListId = useId()
  const inputRef = useRef(null)

  const [config, setConfig] = useState(null)
  const [step, setStep] = useState('pick')
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [crop, setCrop] = useState(INITIAL_CROP)
  const [name, setName] = useState('')
  const [series, setSeries] = useState('')
  const [mode, setMode] = useState('instant')
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  // working / done
  const [photoUrl, setPhotoUrl] = useState('')
  const [spriteUrl, setSpriteUrl] = useState('')
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('')
  const [result, setResult] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetchConfig().then((value) => {
      if (!cancelled) setConfig(value)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl])
  useEffect(() => () => photoUrl && URL.revokeObjectURL(photoUrl), [photoUrl])

  const aiAvailable = Boolean(config?.aiRedraw) && config.aiRemaining > 0
  const seriesOptions = [...new Set(cars.map((car) => car.series).filter(Boolean))]

  function chooseFile(selected) {
    if (!selected) return
    if (!selected.type.startsWith('image/')) {
      setError('That file is not an image. Choose a photo of your car.')
      return
    }
    if (selected.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`That photo is over ${MAX_FILE_MB} MB. Try a smaller one.`)
      return
    }
    setError('')
    setFile(selected)
    setPreviewUrl(URL.createObjectURL(selected))
    setCrop(INITIAL_CROP)
    setStep('frame')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const carName = name.trim()
    if (!carName || !file) return

    setError('')
    setProgress(0)
    setStatus('Reading your photo')
    setStep('working')
    let timer = null

    try {
      // Both routes start the same way: crop the photo down, and make the
      // browser sprite. On the free route that sprite is the result; on the
      // AI route it is the preview shown while the server works.
      const [photo, sprite] = await Promise.all([
        prepareUpload(file, crop),
        pixelateToSprite(file, crop),
      ])
      setPhotoUrl(URL.createObjectURL(photo))
      setSpriteUrl(sprite.dataUrl)

      let car
      if (mode === 'ai' && aiAvailable) {
        setStatus('Sending it to the workshop')
        const started = Date.now()
        timer = setInterval(() => {
          const ratio = Math.min((Date.now() - started) / AI_EXPECTED_MS, 1)
          const eased = Math.round(96 * (1 - (1 - ratio) ** 1.4))
          setProgress(eased)
          if (eased > 18) setStatus('Redrawing it as a 16-bit sprite')
          if (eased > 88) setStatus('Inking the last pixels')
        }, 120)
        car = await uploadCar({ file: photo, name: carName, series: series.trim() })
      } else {
        setStatus('Snapping it to the pixel grid')
        const started = Date.now()
        timer = setInterval(() => {
          setProgress(Math.min(96, Math.round(((Date.now() - started) / SCAN_MS) * 100)))
        }, 60)
        const [saved] = await Promise.all([
          uploadSprite({ sprite, name: carName, series: series.trim() }),
          wait(SCAN_MS),
        ])
        car = saved
      }

      clearInterval(timer)
      setProgress(100)
      addCar(car)
      setResult(car)
      setStep('done')
    } catch (err) {
      clearInterval(timer)
      setError(err.message)
      setStep('frame')
    }
  }

  function startOver() {
    setFile(null)
    setPreviewUrl('')
    setPhotoUrl('')
    setSpriteUrl('')
    setName('')
    setSeries('')
    setResult(null)
    setError('')
    setStep('pick')
  }

  const isWorking = step === 'working'

  return (
    // The dialog cannot be dismissed mid-upload: the request would carry on
    // and the car would appear with nobody watching.
    <Modal title="Pixelator" onClose={isWorking ? () => {} : onClose} width="34rem">
      <Stepper step={step} />

      {error && (
        <p role="alert" className="mb-3 border-[3px] border-ink bg-danger px-3 py-2 text-sm text-fg">
          {error}
        </p>
      )}

      {step === 'pick' && (
        <div className="flex flex-col gap-4">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setIsDragging(false)
              chooseFile(e.dataTransfer.files?.[0])
            }}
            className={`flex cursor-pointer flex-col items-center gap-3 border-[3px] border-dashed px-4 py-10 text-center transition-colors ${
              isDragging ? 'border-rack bg-night-700' : 'border-night-500 bg-night-900 hover:border-pixel'
            }`}
          >
            <img
              src={uploadIcon}
              alt=""
              width={56}
              height={56}
              className="pixelated animate-float h-14 w-14"
            />
            <span className="font-pixel text-3xl uppercase leading-none text-fg">
              Drop a photo here
            </span>
            <span className="text-xs text-fg-muted">or press to choose one from your device</span>
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              chooseFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />

          <ul className="grid gap-2 text-xs leading-relaxed text-fg-muted sm:grid-cols-3">
            <li className="px-inset p-2">
              <span className="font-semibold text-pixel">Side on.</span> Shoot the car from the side,
              level with it.
            </li>
            <li className="px-inset p-2">
              <span className="font-semibold text-pixel">Plain backdrop.</span> A desk or a sheet of
              paper cuts out cleanly.
            </li>
            <li className="px-inset p-2">
              <span className="font-semibold text-pixel">Out of the box.</span> Packaging gets in the
              way of the outline.
            </li>
          </ul>
        </div>
      )}

      {step === 'frame' && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <ImageCropper src={previewUrl} crop={crop} onChange={setCrop} />
            <p className="mt-1.5 text-xs text-fg-dim">
              Drag the box so it hugs the car. Everything outside it is thrown away.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Car name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Twin Mill"
              maxLength={60}
              required
            />
            <Field
              label="Series (optional)"
              value={series}
              onChange={(e) => setSeries(e.target.value)}
              list={seriesListId}
              placeholder="Originals"
              maxLength={60}
            />
            <datalist id={seriesListId}>
              {seriesOptions.map((option) => (
                <option key={option} value={option} />
              ))}
            </datalist>
          </div>

          <fieldset>
            <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-fg-muted">
              How to draw it
            </legend>
            <div className="flex flex-col gap-2 sm:flex-row">
              <ModeCard
                checked={mode === 'instant' || !aiAvailable}
                onSelect={() => setMode('instant')}
                title="Instant"
                tag="Free"
                tagClass="bg-mint text-ink"
              >
                Pixelated right here in your browser. Nothing is uploaded until it is a sprite.
              </ModeCard>
              <ModeCard
                checked={mode === 'ai' && aiAvailable}
                disabled={!aiAvailable}
                onSelect={() => setMode('ai')}
                title="AI redraw"
                tag={aiAvailable ? `${config.aiRemaining} left today` : 'Off'}
                tagClass={aiAvailable ? 'bg-rack text-ink' : 'bg-night-600 text-fg-muted'}
              >
                {aiAvailable
                  ? 'Redrawn by hand, so to speak: flat colour, clean outline. Takes about 15 seconds.'
                  : config?.aiRedraw
                    ? 'You have used today\u2019s redraws. They refill tomorrow.'
                    : 'Switched off here: each redraw is a paid AI call, and this site runs on a budget of zero.'}
              </ModeCard>
            </div>
          </fieldset>

          <div className="flex gap-2">
            <Button onClick={startOver}>Back</Button>
            <Button type="submit" variant="sun" disabled={!name.trim()} className="flex-1">
              Pixelate it
            </Button>
          </div>
        </form>
      )}

      {isWorking && (
        <div className="flex flex-col gap-4" aria-live="polite">
          <div className="px-inset relative mx-auto aspect-[4/3] w-full max-w-sm overflow-hidden">
            {photoUrl && (
              <img src={photoUrl} alt="" className="absolute inset-0 h-full w-full object-contain p-4" />
            )}
            {spriteUrl && (
              <>
                {/* the sprite wipes in over the photo behind a scan line */}
                <div
                  className="absolute inset-0 bg-night-950"
                  style={{ animation: `scan-reveal ${SCAN_MS}ms steps(28) both` }}
                >
                  <img
                    src={spriteUrl}
                    alt=""
                    className={`pixelated h-full w-full object-contain p-4 ${mode === 'ai' && aiAvailable ? 'animate-glow' : ''}`}
                  />
                </div>
                <span
                  className="motion-only absolute inset-y-0 w-1 bg-pixel shadow-[0_0_14px_4px_var(--color-pixel)]"
                  style={{ animation: `scan-bar ${SCAN_MS}ms steps(28) both` }}
                />
              </>
            )}
          </div>

          <p className="text-center font-pixel text-2xl uppercase tracking-wide text-fg">
            {status}
            <span aria-hidden="true" className="animate-caret">
              _
            </span>
          </p>

          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="px-inset relative h-7"
          >
            <div
              className="h-full transition-[width] duration-150"
              style={{
                width: `${progress}%`,
                background:
                  'repeating-linear-gradient(90deg, var(--color-rack) 0 10px, var(--color-rack-deep) 10px 12px)',
              }}
            />
            <span className="absolute inset-0 flex items-center justify-center font-pixel text-xl leading-none text-fg mix-blend-difference">
              {progress}%
            </span>
          </div>
        </div>
      )}

      {step === 'done' && result && (
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="px-inset relative flex h-48 w-full items-center justify-center overflow-hidden">
            <div
              aria-hidden="true"
              className="animate-spin-slow absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2"
              style={{
                background:
                  'repeating-conic-gradient(from 0deg, rgb(255 210 20 / 0.42) 0 10deg, transparent 10deg 24deg)',
                maskImage: 'radial-gradient(circle, black 8%, transparent 60%)',
              }}
            />
            <img
              src={result.pixelImageUrl ?? spriteUrl}
              alt={result.name}
              className="pixelated animate-pop-in relative h-32 w-4/5 object-contain drop-shadow-[0_6px_0_rgb(5_7_13/0.6)]"
            />
          </div>

          <div className="animate-rise-in">
            <p className="px-eyebrow">New car unlocked</p>
            <p className="px-title mt-1 text-4xl text-rack">{result.name}</p>
            <p className="mt-1 text-sm text-fg-muted">
              Parked on the {result.series ? `"${result.series}"` : 'Uncategorized'} shelf.
            </p>
          </div>

          {result.pixelationError && (
            <p className="border-[3px] border-ink bg-night-700 px-3 py-2 text-left text-xs text-fg-muted">
              The AI redraw did not go through, so a simpler cut-out was used instead:{' '}
              {result.pixelationError}
            </p>
          )}

          <div className="flex w-full gap-2">
            <Button onClick={startOver} className="flex-1">
              Add another
            </Button>
            <Button
              variant="sun"
              className="flex-1"
              onClick={() => {
                onClose()
                navigate('/dashboard', { viewTransition: true })
              }}
            >
              See the rack
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}

Pixelator.propTypes = {
  onClose: PropTypes.func.isRequired,
}

export default Pixelator
