import { BODY_NAMES } from '../data/sprites'

// Stand-in paint and body shape for a car with no sprite of its own. Both
// are derived from the car's id, so a given car always looks the same rather
// than changing between renders.
const PAINTS = [
  '#f97316',
  '#38bdf8',
  '#f472b6',
  '#4ade80',
  '#facc15',
  '#a78bfa',
  '#ef4444',
  '#22c55e',
]

function hash(id) {
  let value = 0
  const text = String(id)
  for (let i = 0; i < text.length; i += 1) {
    value = (value * 31 + text.charCodeAt(i)) >>> 0
  }
  return value
}

export function spriteColorFor(id) {
  return PAINTS[hash(id) % PAINTS.length]
}

export function spriteBodyFor(id) {
  return BODY_NAMES[(hash(id) >>> 3) % BODY_NAMES.length]
}

function parseHex(input) {
  const fallback = [56, 189, 248]
  if (typeof input !== 'string') return fallback
  let hex = input.trim().replace(/^#/, '')
  if (hex.length === 3) hex = [...hex].map((c) => c + c).join('')
  if (hex.length < 6) return fallback
  const num = parseInt(hex.slice(0, 6), 16)
  return Number.isNaN(num) ? fallback : [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

// Positive amounts mix towards white, negative towards black.
function shade([r, g, b], amount) {
  const mix = (v) =>
    Math.round(amount > 0 ? v + (255 - v) * amount : v * (1 + amount))
  return `rgb(${mix(r)} ${mix(g)} ${mix(b)})`
}

/** The full sprite palette for one paint colour, keyed by sprite legend char. */
export function spritePalette(color, accent = '#ffd214') {
  const rgb = parseHex(color)
  return {
    0: '#05070d',
    1: shade(rgb, 0.45),
    2: shade(rgb, 0),
    3: shade(rgb, -0.45),
    4: '#38bdf8',
    5: '#ffffff',
    6: '#fef08a',
    7: '#ef4444',
    8: '#0f172a',
    9: '#e2e8f0',
    a: accent,
  }
}
