import { useRef } from 'react'
import PropTypes from 'prop-types'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import Footer from '../components/Footer'
import LandingNav from '../components/LandingNav'
import PipelineDemo from '../components/PipelineDemo'
import PixelCar from '../components/PixelCar'
import Rack from '../components/Rack'
import Reveal from '../components/Reveal'
import SceneCard from '../components/SceneCard'
import { useAuth } from '../context/AuthContext'
import { DEMO_CARS } from '../data/demoCars'
import { SCENES } from '../data/environments'
import hero900 from '../assets/art/hero-900.webp'
import hero1672 from '../assets/art/hero-1672.webp'
import emblem480 from '../assets/art/emblem-480.webp'
import emblem840 from '../assets/art/emblem-840.webp'

const STAGES = ['Collect', 'Organize', 'Showcase']

const TICKER = [
  'Photo in, sprite out',
  '96 x 72 pixels',
  '16 colours a car',
  'One rack, two scenes',
  'Free to try',
  'No account needed for the demo',
]

const STEPS = [
  {
    number: '01',
    title: 'Photograph',
    body: 'Shoot your die-cast from the side on any plain surface, then drag a box around it. Whatever is outside the box is thrown away.',
  },
  {
    number: '02',
    title: 'Pixelate',
    body: 'The car is snapped to a small sprite canvas and capped at 16 colours, so every car in your collection shares one look.',
  },
  {
    number: '03',
    title: 'Display',
    body: 'The sprite lands on your wooden rack, sorted by series. From there you can drive it into the garage or park it at the konbini.',
  },
]

const SHOWROOM = [
  { label: 'Originals', cars: DEMO_CARS.filter((car) => car.series === 'Originals') },
  { label: 'Muscle Mania', cars: DEMO_CARS.filter((car) => car.series === 'Muscle Mania') },
]

const BUILD = [
  {
    title: 'Two ways to draw a car',
    body: 'A pixelator that runs in your browser for free, and an optional AI redraw on the server for a hand-drawn look. The paid route is capped per user per day.',
  },
  {
    title: 'Fast by default',
    body: 'Fonts and art are self-hosted and sized for the screen. The landing page ships without the app or the auth SDK, which load only when you need them.',
  },
  {
    title: 'Yours alone',
    body: 'Sign-in is handled by Neon Auth and verified on every request. Each query is scoped to your account, so nobody else can read or touch your rack.',
  },
]

const STACK = ['React 19', 'Vite', 'Tailwind CSS 4', 'Express 5', 'Prisma', 'Neon Postgres', 'sharp', 'Gemini']

// Cars cruising the coast road in the hero painting. Fixed lanes and speeds,
// so the traffic is the same composition on every visit.
const TRAFFIC = [
  { color: '#ffd214', body: 'racer', bottom: '6%', size: 'h-8 w-20 sm:h-10 sm:w-24', duration: 11, delay: 0 },
  { color: '#f472b6', body: 'van', bottom: '13%', size: 'h-6 w-14 sm:h-7 sm:w-16', duration: 19, delay: -7, reverse: true },
  { color: '#4ade80', body: 'pickup', bottom: '6%', size: 'h-8 w-20 sm:h-10 sm:w-24', duration: 11, delay: -5.5 },
]

const HERO_STARS = [
  ['8%', '12%'], ['19%', '7%'], ['27%', '20%'], ['41%', '9%'], ['53%', '16%'],
  ['64%', '6%'], ['74%', '18%'], ['86%', '10%'], ['93%', '22%'],
]

function Hero({ user, onDemo }) {
  const ref = useRef(null)
  const frame = useRef(0)

  // The painting and the emblem drift a few pixels against the cursor, in
  // opposite directions, which reads as depth. Mouse only: on touch there is
  // no hover position to follow.
  function handlePointerMove(e) {
    if (e.pointerType !== 'mouse') return
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const el = ref.current
      if (!el) return
      const box = el.getBoundingClientRect()
      el.style.setProperty('--mx', ((e.clientX - box.left) / box.width - 0.5).toFixed(3))
      el.style.setProperty('--my', ((e.clientY - box.top) / box.height - 0.5).toFixed(3))
    })
  }

  return (
    <section
      ref={ref}
      onPointerMove={handlePointerMove}
      className="relative isolate flex min-h-svh flex-col overflow-hidden border-b-[3px] border-ink"
      style={{ '--mx': 0, '--my': 0 }}
    >
      <img
        src={hero900}
        srcSet={`${hero900} 900w, ${hero1672} 1672w`}
        sizes="100vw"
        width={1672}
        height={941}
        alt="A pixel art coast road at sunset, with a hot rod parked by the PixelRack garage"
        fetchPriority="high"
        className="pixelated absolute inset-0 -z-20 h-full w-full scale-[1.06] object-cover transition-[translate] duration-300 ease-out"
        style={{ translate: 'calc(var(--mx) * -18px) calc(var(--my) * -10px)' }}
      />
      {/* darkens the middle, where the copy sits, and leaves the edges vivid */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(7_10_23/0.78),rgb(7_10_23/0.45)_55%,rgb(7_10_23/0.2))]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-night-950/80 to-transparent" />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {HERO_STARS.map(([left, top], i) => (
          <span
            key={left}
            className="animate-twinkle absolute h-[3px] w-[3px] bg-white"
            style={{ left, top, animationDelay: `${-i * 0.5}s` }}
          />
        ))}
        <span className="animate-shooting-star motion-only absolute left-[12%] top-[10%] h-0.5 w-24 origin-left bg-gradient-to-r from-transparent to-white" />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 pb-32 pt-20 text-center">
        <div
          className="transition-[translate] duration-300 ease-out"
          style={{ translate: 'calc(var(--mx) * 14px) calc(var(--my) * 9px)' }}
        >
          <img
            src={emblem480}
            srcSet={`${emblem480} 480w, ${emblem840} 840w`}
            sizes="(min-width: 640px) 420px, 76vw"
            width={840}
            height={730}
            alt="PixelRack: a collector photographing a toy car, surrounded by pixel art cars"
            fetchPriority="high"
            className="pixelated animate-float w-[min(76vw,42vh,26rem)] drop-shadow-[0_8px_0_rgb(5_7_13/0.45)]"
          />
        </div>

        <h1 className="px-title animate-rise-in mt-5 text-5xl text-fg sm:text-7xl">
          Your die-cast, <span className="text-rack">in pixels</span>
        </h1>
        <p
          className="animate-rise-in mt-4 max-w-xl text-sm leading-relaxed text-fg-muted sm:text-base"
          style={{ animationDelay: '90ms' }}
        >
          Photograph a Hot Wheels car, turn it into a 16-bit sprite, and park it on a wooden rack,
          in a garage, or under Mt Fuji.
        </p>

        <ol
          className="animate-rise-in mt-5 flex items-center gap-2 font-pixel text-2xl uppercase tracking-[0.14em] text-fg sm:gap-3 sm:text-3xl"
          style={{ animationDelay: '160ms' }}
        >
          {STAGES.map((stage, i) => (
            <li key={stage} className="flex items-center gap-2 sm:gap-3">
              {i > 0 && (
                <span aria-hidden="true" className="text-pixel">
                  &gt;
                </span>
              )}
              <span
                className="animate-glow"
                style={{ animationDuration: '3s', animationDelay: `${i * 1}s` }}
              >
                {stage}
              </span>
            </li>
          ))}
        </ol>

        <div
          className="animate-rise-in mt-7 flex w-full max-w-sm flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:items-center"
          style={{ animationDelay: '240ms' }}
        >
          {user ? (
            <Button to="/dashboard" variant="sun" size="lg">
              Enter my rack
            </Button>
          ) : (
            <>
              <Button to="/register" variant="sun" size="lg">
                Start your rack
              </Button>
              <Button variant="pixel" size="lg" onClick={onDemo}>
                Try the demo
              </Button>
            </>
          )}
        </div>
        {!user && (
          <p className="animate-fade-in mt-3 text-xs text-fg-muted" style={{ animationDelay: '500ms' }}>
            The demo needs no account and stays in your browser.
          </p>
        )}
      </div>

      <div aria-hidden="true" className="motion-only pointer-events-none absolute inset-x-0 bottom-0 h-40">
        {TRAFFIC.map((car) => (
          <div
            key={`${car.body}-${car.delay}`}
            className="absolute left-0"
            style={{
              bottom: car.bottom,
              animation: `${car.reverse ? 'drive-by-reverse' : 'drive-by'} ${car.duration}s linear ${car.delay}s infinite`,
            }}
          >
            <div className="relative">
              <PixelCar
                color={car.color}
                body={car.body}
                flip={car.reverse}
                className={`animate-idle ${car.size} drop-shadow-[0_3px_0_rgb(0_0_0/0.5)]`}
              />
              {/* headlight beam on the road ahead */}
              <span
                className={`absolute top-1/2 h-3 w-14 ${car.reverse ? 'right-full bg-gradient-to-l' : 'left-full bg-gradient-to-r'} from-[rgb(254_240_138/0.5)] to-transparent`}
              />
            </div>
          </div>
        ))}
      </div>

      <a
        href="#how"
        className="animate-bounce-cue absolute bottom-3 left-1/2 -translate-x-1/2 font-pixel text-xl uppercase tracking-widest text-fg-muted hover:text-rack"
      >
        Scroll <span aria-hidden="true">v</span>
      </a>
    </section>
  )
}

Hero.propTypes = {
  user: PropTypes.object,
  onDemo: PropTypes.func.isRequired,
}

function SectionHeading({ id, eyebrow, children, blurb }) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <p className="px-eyebrow">{eyebrow}</p>
      <h2 id={id} className="px-title mt-2 text-5xl text-fg sm:text-6xl">
        {children}
      </h2>
      {blurb && <p className="mt-4 text-sm leading-relaxed text-fg-muted sm:text-base">{blurb}</p>}
    </Reveal>
  )
}

SectionHeading.propTypes = {
  id: PropTypes.string.isRequired,
  eyebrow: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  blurb: PropTypes.string,
}

function LandingPage() {
  const { user, enterDemo } = useAuth()
  const navigate = useNavigate()

  function startDemo() {
    enterDemo()
    navigate('/dashboard', { viewTransition: true })
  }

  return (
    <>
      <LandingNav user={user} />

      <main id="main">
        <Hero user={user} onDemo={startDemo} />

        {/* ticker tape */}
        <div aria-hidden="true" className="overflow-hidden border-b-[3px] border-ink bg-rack py-1.5 text-ink">
          <div className="animate-marquee flex w-max font-pixel text-2xl uppercase leading-none tracking-wider">
            {[...TICKER, ...TICKER].map((item, i) => (
              <span key={i} className="flex items-center gap-6 pr-6">
                {item}
                <span className="h-2 w-2 bg-ink" />
              </span>
            ))}
          </div>
        </div>

        <section aria-labelledby="how-heading" className="scroll-mt-20 px-3 py-16 sm:px-6 sm:py-24" id="how">
          <div className="mx-auto max-w-6xl">
            <SectionHeading
              id="how-heading"
              eyebrow="How it works"
              blurb="Three steps, about as long as it takes to read them."
            >
              Photo in, <span className="text-pixel">sprite out</span>
            </SectionHeading>

            <Reveal className="px-panel mt-10 p-3 sm:p-6">
              <PipelineDemo />
            </Reveal>

            <ol className="mt-6 grid gap-5 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <Reveal as="li" key={step.number} delay={i * 110} className="px-panel p-5">
                  <p className="px-title text-6xl text-rack">{step.number}</p>
                  <h3 className="px-title mt-3 text-3xl text-fg">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg-muted">{step.body}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        <section
          aria-labelledby="showroom-heading"
          id="showroom"
          className="scroll-mt-20 border-y-[3px] border-ink bg-night-950/60 px-3 py-16 sm:px-6 sm:py-24"
        >
          <div className="mx-auto max-w-6xl">
            <SectionHeading
              id="showroom-heading"
              eyebrow="The rack"
              blurb="Every car you add lands on a wooden shelf, grouped by series with a brass plate and a name tag. This is the demo collection."
            >
              A shelf worth <span className="text-rack">showing off</span>
            </SectionHeading>

            <Reveal className="mt-10">
              <Rack title="Demo Collection" shelves={SHOWROOM} />
            </Reveal>

            {!user && (
              <Reveal className="mt-8 flex justify-center">
                <Button variant="pixel" size="lg" onClick={startDemo}>
                  Open the demo rack
                </Button>
              </Reveal>
            )}
          </div>
        </section>

        <section aria-labelledby="scenes-heading" id="scenes" className="scroll-mt-20 px-3 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <SectionHeading
              id="scenes-heading"
              eyebrow="Scenes"
              blurb="The rack holds everything. Scenes hold a chosen few, and each one reacts when you press a car."
            >
              Then take them <span className="text-pixel">somewhere</span>
            </SectionHeading>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {SCENES.map((scene, i) => (
                <Reveal key={scene.id} delay={i * 120}>
                  <SceneCard scene={scene} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="build-heading"
          id="build"
          className="scroll-mt-20 border-t-[3px] border-ink bg-night-950/60 px-3 py-16 sm:px-6 sm:py-24"
        >
          <div className="mx-auto max-w-6xl">
            <SectionHeading id="build-heading" eyebrow="The build">
              Small, quick and <span className="text-rack">cheap to run</span>
            </SectionHeading>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {BUILD.map((item, i) => (
                <Reveal key={item.title} delay={i * 110} className="px-panel p-5">
                  <h3 className="px-title text-3xl text-fg">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-fg-muted">{item.body}</p>
                </Reveal>
              ))}
            </div>

            <Reveal as="ul" aria-label="Technology used" className="mt-8 flex flex-wrap justify-center gap-2">
              {STACK.map((tech) => (
                <li key={tech} className="px-chip bg-night-700 text-fg-muted">
                  {tech}
                </li>
              ))}
            </Reveal>
          </div>
        </section>

        <section aria-labelledby="cta-heading" className="relative isolate overflow-hidden border-t-[3px] border-ink px-4 py-20 text-center sm:py-28">
          <img
            src={hero900}
            alt=""
            loading="lazy"
            decoding="async"
            className="pixelated absolute inset-0 -z-20 h-full w-full object-cover object-bottom"
          />
          <div className="absolute inset-0 -z-10 bg-night-950/75" />

          <Reveal>
            <h2 id="cta-heading" className="px-title text-5xl text-fg sm:text-7xl">
              Got a car <span className="text-rack">on your desk?</span>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-fg-muted sm:text-base">
              That is all you need. It takes one photo to start a rack.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {user ? (
                <Button to="/dashboard" variant="sun" size="lg">
                  Enter my rack
                </Button>
              ) : (
                <>
                  <Button to="/register" variant="sun" size="lg">
                    Start your rack
                  </Button>
                  <Button variant="ghost" size="lg" onClick={startDemo}>
                    Try the demo
                  </Button>
                </>
              )}
            </div>
          </Reveal>
        </section>
      </main>

      <div className="[&>footer]:mt-0">
        <Footer />
      </div>
    </>
  )
}

export default LandingPage
