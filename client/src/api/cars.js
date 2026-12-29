import { API_URL, apiFetch, postForm } from './apiClient'
import { isGuest } from './guest'
import * as local from './localStore'

// Every call checks for demo mode first. A guest's collection lives in their
// browser, so those calls never reach the network.

// The API returns server-relative /uploads paths; the client runs on a
// different origin, so resolve them here rather than in components.
function resolveImageUrls(car) {
  const absolute = (url) => (url && url.startsWith('/') ? `${API_URL}${url}` : url)
  return {
    ...car,
    originalImageUrl: absolute(car.originalImageUrl),
    pixelImageUrl: absolute(car.pixelImageUrl),
  }
}

export async function fetchCars() {
  if (isGuest()) return local.listCars()
  const cars = await apiFetch('/api/cars')
  return cars.map(resolveImageUrls)
}

/** AI route: the server redraws the photo as a sprite. Billed per call. */
export async function uploadCar({ file, name, series, onProgress }) {
  const form = new FormData()
  form.append('image', file)
  form.append('name', name)
  if (series) form.append('series', series)
  return resolveImageUrls(await postForm('/api/cars/upload', form, onProgress))
}

/**
 * Free route: the sprite was already made in the browser, so the server only
 * has to validate and store it. In demo mode it is stored locally instead.
 */
export async function uploadSprite({ sprite, name, series }) {
  if (isGuest()) {
    return local.createCar({ name, series, pixelImageUrl: sprite.dataUrl })
  }
  const form = new FormData()
  form.append('sprite', sprite.blob, 'sprite.png')
  form.append('name', name)
  if (series) form.append('series', series)
  return resolveImageUrls(await postForm('/api/cars/sprite', form))
}

export async function updateCar(id, changes) {
  if (isGuest()) return local.updateCar(id, changes)
  const car = await apiFetch(`/api/cars/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  })
  return resolveImageUrls(car)
}

export function deleteCar(id) {
  if (isGuest()) return local.deleteCar(id)
  return apiFetch(`/api/cars/${id}`, { method: 'DELETE' })
}

export async function fetchPlacements(environmentId) {
  if (isGuest()) return local.getPlacements(environmentId)
  const data = await apiFetch(`/api/environments/${environmentId}/placements`)
  return {
    ...data,
    placements: data.placements.map((p) => ({ ...p, car: resolveImageUrls(p.car) })),
  }
}

/** Pass carId null to clear the slot. */
export function setPlacement(environmentId, slotIndex, carId) {
  if (isGuest()) return local.setPlacement(environmentId, slotIndex, carId)
  return apiFetch(`/api/environments/${environmentId}/placements/${slotIndex}`, {
    method: 'PUT',
    body: JSON.stringify({ carId }),
  })
}
