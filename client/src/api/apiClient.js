import { getSessionToken } from './authClient'

export const API_URL = import.meta.env.VITE_API_URL

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// The API sleeps on a free host and takes a while to wake. A read that lands
// during the wake-up comes back as a gateway error or a dropped connection,
// so reads are retried a couple of times before giving up. Writes are not:
// repeating one could apply it twice.
const RETRY_DELAYS_MS = [1200, 2500]
const WAKING_STATUSES = new Set([502, 503, 504])

export async function apiFetch(path, options = {}) {
  const { auth = true, ...init } = options
  const token = auth ? await getSessionToken() : null
  const isRead = !init.method || init.method === 'GET'

  const request = () =>
    fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    })

  let response
  for (let attempt = 0; ; attempt += 1) {
    const canRetry = isRead && attempt < RETRY_DELAYS_MS.length
    try {
      response = await request()
      if (!(canRetry && WAKING_STATUSES.has(response.status))) break
    } catch {
      if (!canRetry) throw new Error('Could not reach the PixelRack server. Try again in a moment.')
    }
    await sleep(RETRY_DELAYS_MS[attempt])
  }

  let body = null
  try {
    body = await response.json()
  } catch {
    // Non-JSON response, e.g. an HTML error page from the host.
  }

  if (!response.ok) {
    const error = new Error(body?.error || `Request failed with status ${response.status}`)
    error.status = response.status
    error.code = body?.code
    throw error
  }
  return body?.data
}

/**
 * Multipart POST. XHR rather than fetch because it reports real upload
 * progress, which the pixelator shows while a photo is on its way.
 */
export async function postForm(path, form, onProgress) {
  const token = await getSessionToken()

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${API_URL}${path}`)
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total)
    }

    xhr.onload = () => {
      let body
      try {
        body = JSON.parse(xhr.responseText)
      } catch {
        return reject(new Error('Unexpected server response'))
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(body.data)
      else reject(new Error(body.error || 'Upload failed'))
    }

    xhr.onerror = () => reject(new Error('Network error during upload'))
    xhr.send(form)
  })
}
