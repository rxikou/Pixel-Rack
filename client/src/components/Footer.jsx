import { Link } from 'react-router-dom'
import Logo from './Logo'

const REPO_URL = 'https://github.com/rxikou/Pixel-Rack'

function Footer() {
  return (
    <footer className="mt-12 border-t-[3px] border-ink bg-night-950/80">
      <div className="px-stripe" />
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Link to="/" viewTransition aria-label="PixelRack home">
            <Logo className="w-44" sizes="176px" />
          </Link>
          <p className="mt-3 text-xs leading-relaxed text-fg-dim">
            A hobby project for die-cast collectors. Photograph a car, turn it into a pixel sprite,
            park it somewhere nice.
          </p>
        </div>

        <nav aria-label="Footer" className="flex gap-10 text-sm">
          <ul className="flex flex-col gap-2">
            <li className="px-eyebrow">Explore</li>
            <li>
              <Link to="/dashboard" viewTransition className="text-fg-muted hover:text-rack">
                My Rack
              </Link>
            </li>
            <li>
              <Link to="/garage" viewTransition className="text-fg-muted hover:text-rack">
                Virtual Garage
              </Link>
            </li>
            <li>
              <Link to="/konbini" viewTransition className="text-fg-muted hover:text-rack">
                Konbini Lot
              </Link>
            </li>
          </ul>
          <ul className="flex flex-col gap-2">
            <li className="px-eyebrow">Project</li>
            <li>
              <a href={REPO_URL} target="_blank" rel="noreferrer" className="text-fg-muted hover:text-rack">
                Source on GitHub
              </a>
            </li>
            <li>
              <a href={`${REPO_URL}#readme`} target="_blank" rel="noreferrer" className="text-fg-muted hover:text-rack">
                How it is built
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <p className="border-t-2 border-night-700 px-4 py-4 text-center text-[11px] leading-relaxed text-fg-dim">
        PixelRack, est. 2026. Built by Seane Garcia with React, Express and Neon. A fan project:
        Hot Wheels is a trademark of Mattel, which is not affiliated with this site.
      </p>
    </footer>
  )
}

export default Footer
