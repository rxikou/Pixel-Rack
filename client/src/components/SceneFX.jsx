import PropTypes from 'prop-types'

// Ambient life layered over the scene paintings. Everything here is a soft
// light or a speck pinned (in percentages) to a feature of the artwork: the
// tube light and pendant lamps in the garage, the moon, street lamp and shop
// front at the konbini. Pure CSS, no extra images.

const glow = (color) => `radial-gradient(closest-side, ${color}, transparent)`

const MOTES = [
  { left: '24%', top: '52%', delay: 0 },
  { left: '31%', top: '60%', delay: 2.5 },
  { left: '70%', top: '50%', delay: 1.2 },
  { left: '77%', top: '58%', delay: 4 },
  { left: '50%', top: '40%', delay: 5.5 },
]

function GarageFX() {
  return (
    <>
      {/* ceiling tube light, with the occasional dying-starter flicker */}
      <div
        className="animate-flicker absolute"
        style={{
          left: '36%',
          top: '10%',
          width: '28%',
          height: '26%',
          background: glow('rgb(255 244 214 / 0.38)'),
        }}
      />
      {/* pendant lamps and the pools of light under them */}
      {['25.8%', '73.6%'].map((left, i) => (
        <div
          key={left}
          className="animate-glow absolute -translate-x-1/2"
          style={{
            left,
            top: '30%',
            width: '22%',
            height: '36%',
            animationDelay: `${i * -2.2}s`,
            background: glow('rgb(255 190 110 / 0.3)'),
          }}
        />
      ))}
      {MOTES.map((mote) => (
        <span
          key={mote.left}
          className="animate-mote motion-only absolute h-[3px] w-[3px] bg-[#ffe9bf]"
          style={{ left: mote.left, top: mote.top, animationDelay: `${-mote.delay}s` }}
        />
      ))}
    </>
  )
}

const KONBINI_STARS = [
  ['9%', '6%'], ['21%', '4%'], ['33%', '9%'], ['44%', '3%'],
  ['58%', '7%'], ['69%', '4%'], ['78%', '11%'], ['95%', '4%'],
]

function KonbiniFX() {
  return (
    <>
      {KONBINI_STARS.map(([left, top], i) => (
        <span
          key={left}
          className="animate-twinkle absolute h-[3px] w-[3px] bg-white"
          style={{ left, top, animationDelay: `${-i * 0.55}s` }}
        />
      ))}
      {/* moon halo */}
      <div
        className="animate-glow absolute"
        style={{
          left: '82%',
          top: '0%',
          width: '15%',
          height: '24%',
          background: glow('rgb(226 232 255 / 0.3)'),
        }}
      />
      {/* street lamp */}
      <div
        className="animate-flicker absolute"
        style={{
          left: '5%',
          top: '22%',
          width: '13%',
          height: '18%',
          background: glow('rgb(255 214 140 / 0.42)'),
        }}
      />
      {/* warm light spilling out of the shop front */}
      <div
        className="animate-glow absolute"
        style={{
          left: '20%',
          top: '44%',
          width: '54%',
          height: '34%',
          animationDuration: '6s',
          background: glow('rgb(255 220 150 / 0.2)'),
        }}
      />
      {/* reflections shimmering in the wet car park */}
      <div
        className="motion-only absolute inset-x-0 bottom-0 h-[22%] opacity-40 mix-blend-screen"
        style={{
          backgroundImage:
            'repeating-linear-gradient(100deg, transparent 0 46px, rgb(255 214 140 / 0.18) 46px 52px, transparent 52px 120px)',
          animation: 'shimmer-x 9s linear infinite',
          maskImage: 'linear-gradient(to bottom, transparent, black 40%)',
        }}
      />
    </>
  )
}

const LAYERS = { garage: GarageFX, konbini: KonbiniFX }

function SceneFX({ environmentId }) {
  const Layer = LAYERS[environmentId]
  if (!Layer) return null
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <Layer />
    </div>
  )
}

SceneFX.propTypes = {
  environmentId: PropTypes.string.isRequired,
}

export default SceneFX
