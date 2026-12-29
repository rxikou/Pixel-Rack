import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
// Fonts are bundled, not fetched from a font CDN: one less origin to connect
// to before text can render, and the site works without third parties.
import '@fontsource/jersey-10/latin-400.css'
import '@fontsource-variable/roboto-mono/wght.css'
import './index.css'
import { AuthProvider } from './context/AuthContext'
import { router } from './router'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>,
)
