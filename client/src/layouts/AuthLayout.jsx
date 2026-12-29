import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import PixelCar from '../components/PixelCar'
import { useAuth } from '../context/AuthContext'
import hero900 from '../assets/art/hero-900.webp'
import hero1672 from '../assets/art/hero-1672.webp'
import emblem480 from '../assets/art/emblem-480.webp'

/** Shared frame for the login and register screens. */
function AuthLayout() {
  const { user, enterDemo } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  // Someone with a real session has no business on a sign-in screen. A guest
  // does: this is exactly where they come to trade the demo for an account.
  if (user && !user.isGuest) {
    return <Navigate to={location.state?.from ?? '/dashboard'} replace />
  }

  function tryDemo() {
    enterDemo()
    navigate('/dashboard', { viewTransition: true })
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.15fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r-[3px] border-ink lg:block">
        <img
          src={hero900}
          srcSet={`${hero900} 900w, ${hero1672} 1672w`}
          sizes="55vw"
          alt=""
          className="pixelated absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-night-950/70 via-night-950/30 to-night-950/85" />

        <div className="relative flex h-full flex-col items-center justify-center gap-6 p-10 text-center">
          <img
            src={emblem480}
            alt=""
            width={480}
            height={417}
            className="pixelated animate-float w-72 drop-shadow-[0_6px_0_rgb(5_7_13/0.5)]"
          />
          <p className="px-title max-w-sm text-4xl text-fg">
            Collect. Organize. <span className="text-rack">Showcase.</span>
          </p>
        </div>

        <div
          aria-hidden="true"
          className="motion-only absolute bottom-[9%] left-0"
          style={{ animation: 'drive-by 15s linear infinite' }}
        >
          <PixelCar color="#f97316" body="muscle" className="animate-idle h-8 w-20" />
        </div>
      </aside>

      <main id="main" className="flex flex-col items-center justify-center gap-6 px-4 py-10">
        <Link to="/" viewTransition aria-label="PixelRack home">
          <Logo className="w-64" sizes="256px" priority />
        </Link>

        <Outlet />

        <p className="text-center text-xs text-fg-dim">
          Just looking?{' '}
          <button
            type="button"
            onClick={tryDemo}
            className="cursor-pointer font-semibold text-pixel hover:underline"
          >
            Try the demo
          </button>{' '}
          without an account.
        </p>
      </main>
    </div>
  )
}

export default AuthLayout
