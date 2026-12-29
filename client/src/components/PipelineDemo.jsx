import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import PixelCar from './PixelCar'

// A looping, self-running picture of the whole product: a photo goes in, gets
// snapped to the pixel grid, and lands on a shelf. It is drawn entirely in
// SVG and CSS, so the landing page explains itself without a video file.

const RUNS = [
  { color: '#f97316', body: 'coupe' },
  { color: '#38bdf8', body: 'muscle' },
  { color: '#f472b6', body: 'racer' },
  { color: '#4ade80', body: 'pickup' },
]

const PHASE_MS = 1900
const SWATCHES = ['#05070d', '#0f172a', '#e2e8f0', '#ffffff', '#38bdf8', '#fef08a', '#ef4444']

/** The "photograph": the same car, but smooth, shaded and slightly askew. */
function PhotoCar({ color }) {
  return (
    <svg viewBox="0 0 64 34" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="photo-paint" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="29" rx="27" ry="3" fill="#000" opacity="0.35" />
      <path
        d="M5 24 Q4 17 11 16 L21 15 Q27 7 37 7 L44 7 Q52 8 56 16 L60 18 Q62 19 62 23 L62 25 L5 25 Z"
        fill={color}
      />
      <path
        d="M5 24 Q4 17 11 16 L21 15 Q27 7 37 7 L44 7 Q52 8 56 16 L60 18 Q62 19 62 23 L62 25 L5 25 Z"
        fill="url(#photo-paint)"
      />
      <path d="M24 15 Q28 9.5 36 9.5 L36 15 Z" fill="#bae6fd" />
      <path d="M38 9.5 L43.5 9.5 Q49 10.5 52 15 L38 15 Z" fill="#bae6fd" />
      <circle cx="18" cy="25" r="5.5" fill="#1e293b" />
      <circle cx="18" cy="25" r="2.4" fill="#cbd5e1" />
      <circle cx="48" cy="25" r="5.5" fill="#1e293b" />
      <circle cx="48" cy="25" r="2.4" fill="#cbd5e1" />
    </svg>
  )
}
PhotoCar.propTypes = { color: PropTypes.string.isRequired }

function Station({ number, label, active, children }) {
  return (
    <div
      className={`relative flex flex-1 flex-col border-[3px] bg-night-900 transition-[border-color,transform] duration-300 ${
        active ? 'border-rack md:-translate-y-1.5' : 'border-ink'
      }`}
    >
      <div
        className={`flex items-center gap-2 border-b-[3px] border-ink px-2 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors duration-300 ${
          active ? 'bg-rack text-ink' : 'bg-night-700 text-fg-muted'
        }`}
      >
        <span className="font-pixel text-xl leading-none">{number}</span>
        {label}
      </div>
      <div className="relative flex h-36 items-center justify-center overflow-hidden p-3 sm:h-40">
        {children}
      </div>
    </div>
  )
}
Station.propTypes = {
  number: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  active: PropTypes.bool.isRequired,
  children: PropTypes.node.isRequired,
}

function PipelineDemo() {
  const ref = useRef(null)
  const [tick, setTick] = useState(0)

  // Only runs while it is on screen, and holds still for anyone who has
  // asked their system for less motion.
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    let timer = null
    const start = () => {
      if (!timer) timer = setInterval(() => setTick((n) => n + 1), PHASE_MS)
    }
    const stop = () => {
      clearInterval(timer)
      timer = null
    }

    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? start() : stop()),
      { threshold: 0.3 },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      stop()
    }
  }, [])

  const phase = tick % 3
  const run = RUNS[Math.floor(tick / 3) % RUNS.length]

  return (
    <div ref={ref} aria-hidden="true" className="flex flex-col gap-3 md:flex-row md:items-stretch md:gap-0">
      <Station number="01" label="Photograph" active={phase === 0}>
        {/* a snapshot: white border, slight tilt, a flash when it is taken */}
        <div className="relative w-40 rotate-[-4deg] border-[6px] border-b-[18px] border-[#f8fafc] bg-[#c8b79a] shadow-[4px_5px_0_rgb(0_0_0/0.5)]">
          <div className="aspect-[64/34] bg-gradient-to-b from-[#d9c9ad] to-[#a8957a]">
            <PhotoCar color={run.color} />
          </div>
          {phase === 0 && (
            <span key={tick} className="animate-sparkle-pop absolute inset-0 bg-white" />
          )}
        </div>
      </Station>

      <Connector lit={phase === 1} />

      <Station number="02" label="Pixelate" active={phase === 1}>
        <div
          className="relative w-44"
          style={{
            backgroundImage:
              'linear-gradient(rgb(56 189 248 / 0.14) 1px, transparent 1px), linear-gradient(90deg, rgb(56 189 248 / 0.14) 1px, transparent 1px)',
            backgroundSize: '8px 8px',
          }}
        >
          <div className="relative aspect-[64/34]">
            <div className="absolute inset-0 opacity-30 blur-[1px]">
              <PhotoCar color={run.color} />
            </div>
            <div
              key={phase === 1 ? tick : 'held'}
              className="absolute inset-0 flex items-end pb-[7%]"
              style={
                phase === 1
                  ? { animation: `scan-reveal ${PHASE_MS - 500}ms steps(16) both` }
                  : { clipPath: phase === 2 ? 'none' : 'inset(0 100% 0 0)' }
              }
            >
              <PixelCar color={run.color} body={run.body} className="h-[84%] w-full" />
            </div>
            {phase === 1 && (
              <span
                key={tick}
                className="absolute inset-y-0 w-1 bg-pixel shadow-[0_0_12px_3px_var(--color-pixel)]"
                style={{ animation: `scan-bar ${PHASE_MS - 500}ms steps(16) both` }}
              />
            )}
          </div>
          <div className="mt-2 flex justify-center gap-0.5">
            {[run.color, ...SWATCHES].map((swatch, i) => (
              <span
                key={`${swatch}-${i}`}
                className="h-2.5 w-2.5 border border-ink"
                style={{ background: swatch }}
              />
            ))}
          </div>
        </div>
      </Station>

      <Connector lit={phase === 2} />

      <Station number="03" label="Display" active={phase === 2}>
        <div className="wood-grain flex w-44 flex-col border-[3px] border-ink">
          <div className="flex h-[4.5rem] items-end justify-center px-2">
            {phase === 2 && (
              <div key={tick} className="animate-drop-in w-28">
                <PixelCar color={run.color} body={run.body} className="h-14 w-full" />
              </div>
            )}
          </div>
          <div className="h-[3px] bg-wood-200" />
          <div className="h-3 bg-gradient-to-b from-wood-400 to-wood-600" />
          <div className="h-1 bg-ink" />
        </div>
      </Station>
    </div>
  )
}

function Connector({ lit }) {
  return (
    <div className="flex items-center justify-center md:w-12">
      <span
        className={`font-pixel text-4xl leading-none transition-colors duration-300 ${
          lit ? 'text-rack' : 'text-night-500'
        } rotate-90 md:rotate-0`}
      >
        &gt;&gt;
      </span>
    </div>
  )
}
Connector.propTypes = { lit: PropTypes.bool.isRequired }

export default PipelineDemo
