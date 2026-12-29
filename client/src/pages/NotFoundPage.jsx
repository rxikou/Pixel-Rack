import Button from '../components/Button'
import PixelCar from '../components/PixelCar'

function NotFoundPage() {
  return (
    <main
      id="main"
      className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center"
    >
      <p className="px-title px-duo text-[7rem] sm:text-[10rem]">404</p>

      <div className="relative h-12 w-56 overflow-hidden">
        <div className="absolute inset-x-0 bottom-1.5 flex justify-center">
          <PixelCar color="#f472b6" body="van" flip className="animate-idle h-9 w-24" />
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-1"
          style={{
            background:
              'repeating-linear-gradient(90deg, var(--color-fg-dim) 0 24px, transparent 24px 48px)',
          }}
        />
      </div>

      <div>
        <h1 className="px-title text-4xl text-fg sm:text-5xl">Wrong turn</h1>
        <p className="mt-3 max-w-sm text-sm text-fg-muted">
          There is no page at this address. The rack is back the way you came.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Button to="/" variant="sun">
          Back to start
        </Button>
        <Button to="/dashboard" variant="ghost">
          My Rack
        </Button>
      </div>
    </main>
  )
}

export default NotFoundPage
