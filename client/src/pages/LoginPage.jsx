import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import Field from '../components/Field'
import { useAuth } from '../context/AuthContext'

function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      await signIn(email, password)
      navigate(location.state?.from ?? '/dashboard', { viewTransition: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="px-panel animate-rise-in w-full max-w-sm">
      <div className="bg-night-700 px-5 py-3">
        <h1 className="px-title text-3xl text-fg">Welcome back</h1>
      </div>
      <div className="px-stripe" />

      <div className="flex flex-col gap-4 p-5">
        {error && (
          <p role="alert" className="border-[3px] border-ink bg-danger px-3 py-2 text-sm text-fg">
            {error}
          </p>
        )}

        <Field
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Button type="submit" variant="sun" size="md" disabled={isSubmitting} className="mt-1 w-full">
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </Button>

        <p className="text-center text-xs text-fg-muted">
          No account yet?{' '}
          <Link to="/register" viewTransition className="font-semibold text-pixel hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </form>
  )
}

export default LoginPage
