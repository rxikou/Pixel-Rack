import { lazy, Suspense, useCallback, useMemo, useState } from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import SiteNav from '../components/SiteNav'
import Footer from '../components/Footer'
import PixelLoader from '../components/PixelLoader'
import { useAuth } from '../context/AuthContext'
import { CollectionProvider } from '../context/CollectionContext'
import { PixelatorContext } from '../context/PixelatorContext'

// Only needed once someone decides to add a car.
const Pixelator = lazy(() => import('../components/Pixelator'))

function DemoBanner() {
  return (
    <div className="border-b-[3px] border-ink bg-night-700 px-3 py-2 text-center text-xs text-fg-muted sm:text-sm">
      <span className="px-chip mr-2 bg-rack text-ink">Demo</span>
      This rack lives in your browser.{' '}
      <Link to="/register" viewTransition className="font-semibold text-rack hover:underline">
        Create an account
      </Link>{' '}
      to keep a collection across devices.
    </div>
  )
}

/**
 * The shell around the signed-in app: navigation, the shared car collection
 * and the pixelator. It is also the auth gate, so no page inside it has to
 * check for a user.
 */
function AppLayout() {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  const [pixelatorOpen, setPixelatorOpen] = useState(false)

  const open = useCallback(() => setPixelatorOpen(true), [])
  const close = useCallback(() => setPixelatorOpen(false), [])
  const pixelator = useMemo(() => ({ open }), [open])

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <PixelLoader label="Checking your pass" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return (
    // Keyed by user, so switching account can never show the last one's cars.
    <CollectionProvider key={user.id}>
      <PixelatorContext.Provider value={pixelator}>
        <div className="flex min-h-dvh flex-col pb-[4.5rem] md:pb-0">
          <SiteNav />
          {user.isGuest && <DemoBanner />}
          <main id="main" className="flex-1">
            <Outlet />
          </main>
          <Footer />
        </div>

        {pixelatorOpen && (
          <Suspense fallback={null}>
            <Pixelator onClose={close} />
          </Suspense>
        )}
      </PixelatorContext.Provider>
    </CollectionProvider>
  )
}

export default AppLayout
