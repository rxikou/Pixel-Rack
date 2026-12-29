import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import Field from '../components/Field'
import { useAuth } from '../context/AuthContext'
import { apiFetch } from '../api/apiClient'

function RegisterPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [usernameError, setUsernameError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setUsernameError('')
    setIsSubmitting(true)
    try {
      // Checked before the auth account is created, so a taken username
      // cannot leave someone with credentials but no profile.
      const { available } = await apiFetch(
        `/api/users/username-available?username=${encodeURIComponent(username)}`,
        { auth: false },
      )
      if (!available) {
        setUsernameError('That username is already taken')
        return
      }

      await signUp(email, password, username)
      await apiFetch('/api/users/me', {
        method: 'PUT',
        body: JSON.stringify({ username }),
      })
      navigate('/dashboard', { viewTransition: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="px-panel animate-rise-in w-full max-w-sm">
      <div className="bg-night-700 px-5 py-3">
        <h1 className="px-title text-3xl text-fg">Start your rack</h1>
      </div>
      <div className="px-stripe" />

      <div className="flex flex-col gap-4 p-5">
        {error && (
          <p role="alert" className="border-[3px] border-ink bg-danger px-3 py-2 text-sm text-fg">
            {error}
          </p>
        )}

        <Field
          label="Username"
          type="text"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          error={usernameError}
          required
        />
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
          autoComplete="new-password"
          hint="At least 8 characters."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />

        <Button type="submit" variant="sun" disabled={isSubmitting} className="mt-1 w-full">
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </Button>

        <p className="text-center text-xs text-fg-muted">
          Already collecting?{' '}
          <Link to="/login" viewTransition className="font-semibold text-pixel hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </form>
  )
}

export default RegisterPage
