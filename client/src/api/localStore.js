import { DEMO_CARS, DEMO_PLACEMENTS } from '../data/demoCars'
import { ENVIRONMENTS } from '../data/environments'

// Demo mode's stand-in for the API: the same operations, answered from
// localStorage. Each function returns what the matching endpoint returns, so
// the pages cannot tell which one they are talking to.
const KEY = 'pixelrack-demo-v1'
const MAX_CARS = 40

let memory = null

function seed() {
  const createdAt = new Date().toISOString()
  return {
    cars: DEMO_CARS.map((car) => ({ ...car, pixelImageUrl: null, createdAt })),
    placements: structuredClone(DEMO_PLACEMENTS),
  }
}

function read() {
  if (memory) return memory
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed?.cars) && parsed.placements) {
        memory = parsed
        return memory
      }
    }
  } catch {
    // Unreadable or corrupt: fall through and start from the seed.
  }
  memory = seed()
  return memory
}

function write(state) {
  memory = state
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Quota or private mode. The in-memory copy still serves this visit.
  }
}

function newId() {
  return `local-${crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`}`
}

export async function listCars() {
  return read().cars
}

export async function createCar({ name, series, pixelImageUrl }) {
  const state = read()
  if (state.cars.length >= MAX_CARS) {
    throw new Error(`The demo rack holds ${MAX_CARS} cars. Remove one to make room.`)
  }
  const car = {
    id: newId(),
    name,
    series: series || null,
    pixelImageUrl,
    originalImageUrl: null,
    createdAt: new Date().toISOString(),
  }
  write({ ...state, cars: [...state.cars, car] })
  return car
}

export async function updateCar(id, changes) {
  const state = read()
  const existing = state.cars.find((car) => car.id === id)
  if (!existing) throw new Error('Car not found')
  const updated = { ...existing }
  if (changes.name !== undefined) updated.name = changes.name
  if (changes.series !== undefined) updated.series = changes.series?.trim() || null
  write({ ...state, cars: state.cars.map((car) => (car.id === id ? updated : car)) })
  return updated
}

export async function deleteCar(id) {
  const state = read()
  const placements = Object.fromEntries(
    Object.entries(state.placements).map(([envId, slots]) => [
      envId,
      Object.fromEntries(Object.entries(slots).filter(([, carId]) => carId !== id)),
    ]),
  )
  write({ cars: state.cars.filter((car) => car.id !== id), placements })
  return { id }
}

export async function getPlacements(environmentId) {
  const state = read()
  const environment = ENVIRONMENTS.find((env) => env.id === environmentId)
  if (!environment) throw new Error('Environment not found')

  const placements = Object.entries(state.placements[environmentId] ?? {})
    .map(([slotIndex, carId]) => ({
      slotIndex: Number(slotIndex),
      car: state.cars.find((car) => car.id === carId),
    }))
    .filter((placement) => placement.car)
    .sort((a, b) => a.slotIndex - b.slotIndex)

  return { environment: { id: environment.id, name: environment.name, slots: environment.slots }, placements }
}

/** Same rule as the API: a car appears once per scene, so placing it moves it. */
export async function setPlacement(environmentId, slotIndex, carId) {
  const state = read()
  const slots = Object.fromEntries(
    Object.entries(state.placements[environmentId] ?? {}).filter(
      ([index, placed]) => Number(index) !== slotIndex && placed !== carId,
    ),
  )
  if (carId !== null) slots[slotIndex] = carId
  write({ ...state, placements: { ...state.placements, [environmentId]: slots } })
  return { slotIndex, car: state.cars.find((car) => car.id === carId) ?? null }
}

export function resetDemo() {
  write(seed())
}
