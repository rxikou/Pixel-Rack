import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import Button from './Button'
import Logo from './Logo'
import MusicToggle from './MusicToggle'

const SECTIONS = [
  { href: '#how', label: 'How it works' },
  { href: '#showroom', label: 'Showroom' },
  { href: '#scenes', label: 'Scenes' },
  { href: '#build', label: 'The build' },
]

/**
 * The landing page's own bar. It floats clear over the hero painting and
 * turns solid once the page has scrolled, so it never fights the artwork.
 */
function LandingNav({ user }) {
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color] duration-300 ${
        solid
          ? 'border-b-[3px] border-ink bg-night-900/92 backdrop-blur-sm'
          : 'border-b-[3px] border-transparent'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-3 sm:px-6 md:h-16">
        <Link
          to="/"
          aria-label="PixelRack home"
          className={`shrink-0 transition-opacity duration-300 ${solid ? 'opacity-100' : 'opacity-0'}`}
          tabIndex={solid ? 0 : -1}
        >
          <Logo className="w-36 md:w-44" sizes="(min-width: 768px) 176px, 144px" />
        </Link>

        <nav aria-label="Sections" className="ml-4 hidden items-center gap-1 lg:flex">
          {SECTIONS.map((section) => (
            <a
              key={section.href}
              href={section.href}
              className="px-3 py-2 font-pixel text-xl uppercase leading-none tracking-wide text-fg-muted transition-colors hover:text-rack"
            >
              {section.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <MusicToggle />
          {user ? (
            <Button to="/dashboard" variant="sun" size="sm">
              My Rack
            </Button>
          ) : (
            <>
              <Button to="/login" variant="ghost" size="sm">
                Log in
              </Button>
              <Button to="/register" variant="sun" size="sm" className="hidden sm:inline-flex">
                Sign up
              </Button>
            </>
          )}
        </div>
      </div>
      {solid && <div className="px-stripe" />}
    </header>
  )
}

LandingNav.propTypes = {
  user: PropTypes.object,
}

export default LandingNav
