// The Neon Auth SDK is the single largest dependency in the app. Loading it
// on demand keeps it out of the first download, so the landing page paints
// before a visitor has paid for code they may never use (a guest in demo mode
// never loads it at all).
let clientPromise = null

export function getAuthClient() {
  if (!clientPromise) {
    clientPromise = import('@neondatabase/neon-js/auth').then(({ createAuthClient }) =>
      createAuthClient(import.meta.env.VITE_NEON_AUTH_URL),
    )
    // A failed download (offline, flaky network) should be retryable rather
    // than cached as a permanent rejection.
    clientPromise.catch(() => {
      clientPromise = null
    })
  }
  return clientPromise
}

export async function getSessionToken() {
  const client = await getAuthClient()
  const { data } = await client.getSession()
  return data?.session?.token ?? null
}
