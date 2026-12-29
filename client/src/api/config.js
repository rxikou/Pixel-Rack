import { apiFetch } from './apiClient'
import { isGuest } from './guest'

// What a deployment has switched on. `aiRedraw` is the paid server route; the
// in-browser pixelator is always available, so there is always a way to add
// a car. Anything that goes wrong reading this falls back to free-only, which
// can never promise a feature the server would then refuse.
const FREE_ONLY = Object.freeze({ aiRedraw: false, aiDailyLimit: 0, aiRemaining: 0 })

export async function fetchConfig() {
  if (isGuest()) return FREE_ONLY
  try {
    const config = await apiFetch('/api/config')
    return {
      aiRedraw: Boolean(config?.pixelationEnabled),
      aiDailyLimit: config?.aiDailyLimit ?? 0,
      aiRemaining: config?.aiRemaining ?? config?.aiDailyLimit ?? 0,
    }
  } catch {
    return FREE_ONLY
  }
}
