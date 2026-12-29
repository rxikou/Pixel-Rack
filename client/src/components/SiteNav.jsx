import { Link, NavLink, useNavigate } from 'react-router-dom'
import Logo from './Logo'
import MusicToggle from './MusicToggle'
import { useAuth } from '../context/AuthContext'
import { usePixelator } from '../context/PixelatorContext'
import houseIcon from '../assets/icons/house.png'
import rackIcon from '../assets/icons/rack.png'
import garageIcon from '../assets/icons/garage.png'
import konbiniIcon from '../assets/icons/konbini.png'
import uploadIcon from '../assets/icons/upload.png'

const LINKS = [
  { to: '/', label: 'Home', icon: houseIcon },
  { to: '/dashboard', label: 'My Rack', short: 'Rack', icon: rackIcon },
  { to: '/garage', label: 'Garage', icon: garageIcon },
  { to: '/konbini', label: 'Konbini', icon: konbiniIcon },
]

const desktopLink = ({ isActive }) =>
  `flex items-center gap-2 px-3 py-2 font-pixel text-xl uppercase leading-none tracking-wide transition-colors ${
    isActive
      ? 'bg-night-700 text-rack shadow-[inset_0_-3px_0_var(--color-rack)]'
      : 'text-fg-muted hover:bg-night-800 hover:text-fg'
  }`

const tabLink = ({ isActive }) =>
  `flex flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider ${
    isActive ? 'text-rack' : 'text-fg-muted'
  }`

/**
 * App navigation. One set of destinations, laid out twice: a bar across the
 * top on desktop, and a thumb-reach tab bar along the bottom on phones, with
 * "add a car" as the raised centre button the way a game HUD would have it.
 */
function SiteNav() {
  const { user, signOut } = useAuth()
  const pixelator = usePixelator()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/', { viewTransition: true })
  }

  const displayName = user.isGuest ? 'Guest' : (user.name ?? user.email)

  return (
    <>
      <header className="sticky top-0 z-40 border-b-[3px] border-ink bg-night-900/92 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-3 sm:px-6 md:h-16">
          <Link to="/" viewTransition aria-label="PixelRack home" className="shrink-0">
            <Logo className="w-36 md:w-44" sizes="(min-width: 768px) 176px, 144px" priority />
          </Link>

          <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
            {LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end viewTransition className={desktopLink}>
                <img src={link.icon} alt="" width={28} height={28} className="pixelated h-7 w-7" />
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={pixelator.open}
              className="px-btn px-btn-sun hidden px-3 py-1.5 text-xl md:inline-flex"
            >
              <img src={uploadIcon} alt="" width={24} height={24} className="pixelated h-6 w-6" />
              Add a car
            </button>

            <MusicToggle />

            <span
              title={displayName}
              className="px-inset hidden max-w-[11rem] truncate px-3 py-2 text-xs font-semibold uppercase tracking-wider text-fg sm:block"
            >
              {displayName}
            </span>

            <button
              type="button"
              onClick={handleSignOut}
              className="px-btn px-btn-ghost px-3 py-1.5 text-lg"
            >
              {user.isGuest ? 'Exit' : 'Log out'}
            </button>
          </div>
        </div>
        <div className="px-stripe" />
      </header>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 items-end border-t-[3px] border-ink bg-night-900/96 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden"
      >
        {LINKS.slice(0, 2).map((link) => (
          <NavLink key={link.to} to={link.to} end viewTransition className={tabLink}>
            <img src={link.icon} alt="" width={28} height={28} className="pixelated h-7 w-7" />
            {link.short ?? link.label}
          </NavLink>
        ))}

        <button
          type="button"
          onClick={pixelator.open}
          aria-label="Add a car"
          className="flex cursor-pointer flex-col items-center gap-0.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-rack"
        >
          <span className="px-btn px-btn-sun -mt-5 h-12 w-12 p-0">
            <img src={uploadIcon} alt="" width={28} height={28} className="pixelated h-7 w-7" />
          </span>
          Add
        </button>

        {LINKS.slice(2).map((link) => (
          <NavLink key={link.to} to={link.to} end viewTransition className={tabLink}>
            <img src={link.icon} alt="" width={28} height={28} className="pixelated h-7 w-7" />
            {link.label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}

export default SiteNav
