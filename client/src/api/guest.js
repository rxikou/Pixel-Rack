// Demo mode flag. A guest explores the full app with a collection that lives
// in their own browser: no account, no API calls, nothing to pay for. Kept in
// its own tiny module so both the auth context and the API layer can read it
// without importing each other.
const KEY = 'pixelrack-guest'

export const GUEST_USER = Object.freeze({
  id: 'guest',
  name: 'Guest Collector',
  email: null,
  isGuest: true,
})

export function isGuest() {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function setGuest(enabled) {
  try {
    if (enabled) localStorage.setItem(KEY, '1')
    else localStorage.removeItem(KEY)
  } catch {
    // Storage is unavailable (private mode): demo mode then lasts until the
    // page reloads, which is an acceptable way to degrade.
  }
}
