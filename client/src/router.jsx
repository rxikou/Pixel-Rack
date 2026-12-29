import { createBrowserRouter } from 'react-router-dom'
import RootLayout from './layouts/RootLayout'
import LandingPage from './pages/LandingPage'
import PixelLoader from './components/PixelLoader'

// The landing page ships in the first download, since it is where almost
// every visit starts. Everything behind it is fetched on demand, so a visitor
// who only reads the home page never downloads the app, and nobody downloads
// the auth SDK until a screen actually needs a session.
const page = (load) => async () => ({ Component: (await load()).default })

const bootScreen = (
  <div className="flex min-h-dvh items-center justify-center bg-night-900">
    <PixelLoader label="Starting engines" />
  </div>
)

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    hydrateFallbackElement: bootScreen,
    children: [
      { index: true, element: <LandingPage /> },
      {
        lazy: page(() => import('./layouts/AuthLayout')),
        children: [
          {
            path: 'login',
            lazy: page(() => import('./pages/LoginPage')),
            handle: { title: 'Log in' },
          },
          {
            path: 'register',
            lazy: page(() => import('./pages/RegisterPage')),
            handle: { title: 'Create your rack' },
          },
        ],
      },
      {
        lazy: page(() => import('./layouts/AppLayout')),
        children: [
          {
            path: 'dashboard',
            lazy: page(() => import('./pages/DashboardPage')),
            handle: { title: 'My Rack' },
          },
          {
            path: 'garage',
            lazy: page(() => import('./pages/ScenePage')),
            handle: { title: 'Virtual Garage' },
          },
          {
            path: 'konbini',
            lazy: page(() => import('./pages/ScenePage')),
            handle: { title: 'Konbini Lot' },
          },
        ],
      },
      {
        path: '*',
        lazy: page(() => import('./pages/NotFoundPage')),
        handle: { title: 'Wrong turn' },
      },
    ],
  },
])
