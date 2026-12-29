import { createContext, useContext } from 'react'

// Lets anything inside the app shell (the nav, an empty rack, a scene with no
// cars to place) open the pixelator, which the shell itself owns.
export const PixelatorContext = createContext(null)

export function usePixelator() {
  const ctx = useContext(PixelatorContext)
  if (!ctx) throw new Error('usePixelator must be used within the app shell')
  return ctx
}
