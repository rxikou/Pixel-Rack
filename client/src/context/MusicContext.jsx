import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import themeUrl from '../assets/theme.mp3'

const MusicContext = createContext(null)

// Comfortable background level. Music is strictly opt-in: nothing plays, and
// nothing is even downloaded, until the visitor presses the toggle. Living in
// the root layout means it keeps playing as they move between pages.
const VOLUME = 0.25

export function MusicProvider({ children }) {
  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const toggle = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio(themeUrl)
      audio.loop = true
      audio.volume = VOLUME
      audioRef.current = audio
    }
    const audio = audioRef.current
    if (audio.paused) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false))
    } else {
      audio.pause()
      setIsPlaying(false)
    }
  }, [])

  useEffect(() => () => audioRef.current?.pause(), [])

  const value = useMemo(() => ({ isPlaying, toggle }), [isPlaying, toggle])
  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>
}

MusicProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

// eslint-disable-next-line react-refresh/only-export-components
export function useMusic() {
  const ctx = useContext(MusicContext)
  if (!ctx) throw new Error('useMusic must be used within MusicProvider')
  return ctx
}
