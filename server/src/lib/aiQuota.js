// The AI redraw is the only thing in PixelRack that costs money per use, so
// it has two guards: a master switch that is off unless a deployment turns it
// on, and a per-user daily allowance.
//
// The allowance is counted in memory. That is deliberate: it needs no table
// and no migration, and the worst case (the server restarts and the counts
// reset) only hands a user a fresh allowance early. For a single small
// instance that is a fine trade.

const DAY_MS = 24 * 60 * 60 * 1000

const used = new Map()
let day = Math.floor(Date.now() / DAY_MS)

function rollOver() {
  const today = Math.floor(Date.now() / DAY_MS)
  if (today !== day) {
    day = today
    used.clear()
  }
}

/** Off unless PIXELATION_ENABLED is exactly "true". */
export function isAiEnabled() {
  return process.env.PIXELATION_ENABLED === 'true'
}

export function dailyLimit() {
  const limit = Number(process.env.DAILY_AI_UPLOAD_LIMIT ?? 5)
  return Number.isFinite(limit) && limit >= 0 ? Math.floor(limit) : 5
}

export function remainingFor(userId) {
  rollOver()
  return Math.max(0, dailyLimit() - (used.get(userId) ?? 0))
}

/** Takes one redraw from the user's allowance. False if none are left. */
export function consume(userId) {
  if (remainingFor(userId) <= 0) return false
  used.set(userId, (used.get(userId) ?? 0) + 1)
  return true
}

/** Hands a redraw back, for when the AI step failed and nothing was billed. */
export function refund(userId) {
  const count = used.get(userId) ?? 0
  if (count > 0) used.set(userId, count - 1)
}
