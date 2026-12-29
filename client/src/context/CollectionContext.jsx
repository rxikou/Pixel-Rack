import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import {
  fetchCars,
  deleteCar as deleteCarRequest,
  updateCar as updateCarRequest,
} from '../api/cars'

const CollectionContext = createContext(null)

/**
 * The signed-in user's cars, loaded once for the whole app shell. The rack,
 * both scenes and the pixelator all read the same list, so moving between
 * pages does not refetch it and a new car shows up everywhere at once.
 */
export function CollectionProvider({ children }) {
  const [cars, setCars] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchCars()
      .then((list) => {
        if (cancelled) return
        setCars(list)
        setError('')
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [attempt])

  const reload = useCallback(() => {
    setIsLoading(true)
    setAttempt((n) => n + 1)
  }, [])

  const addCar = useCallback((car) => {
    setCars((prev) => [...prev, car])
  }, [])

  const saveCar = useCallback(async (id, changes) => {
    const updated = await updateCarRequest(id, changes)
    setCars((prev) => prev.map((car) => (car.id === id ? { ...car, ...updated } : car)))
    return updated
  }, [])

  const removeCar = useCallback(async (id) => {
    let previous = []
    // Optimistic: the car leaves the shelf at once, and comes back if the
    // server says no, so the screen can never drift from what is stored.
    setCars((prev) => {
      previous = prev
      return prev.filter((car) => car.id !== id)
    })
    try {
      await deleteCarRequest(id)
    } catch (err) {
      setCars(previous)
      throw err
    }
  }, [])

  const value = useMemo(
    () => ({ cars, isLoading, error, reload, addCar, saveCar, removeCar }),
    [cars, isLoading, error, reload, addCar, saveCar, removeCar],
  )

  return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>
}

CollectionProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCollection() {
  const ctx = useContext(CollectionContext)
  if (!ctx) throw new Error('useCollection must be used within CollectionProvider')
  return ctx
}
