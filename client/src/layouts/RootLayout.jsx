import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useMatches } from 'react-router-dom'
import BackgroundFX from '../components/BackgroundFX'
import { MusicProvider } from '../context/MusicContext'
import { ToastProvider } from '../context/ToastContext'

const SITE_NAME = 'PixelRack'
const DEFAULT_TITLE = 'PixelRack - Hot Wheels Pixel Art Hub'

/** Everything that is true of every page: the sky, the music, the toasts. */
function RootLayout() {
  const matches = useMatches()
  const title = [...matches].reverse().find((match) => match.handle?.title)?.handle.title

  useEffect(() => {
    document.title = title ? `${title} - ${SITE_NAME}` : DEFAULT_TITLE
  }, [title])

  return (
    <MusicProvider>
      <ToastProvider>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:border-[3px] focus:border-ink focus:bg-rack focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
        >
          Skip to content
        </a>
        <BackgroundFX />
        <Outlet />
        <ScrollRestoration />
      </ToastProvider>
    </MusicProvider>
  )
}

export default RootLayout
