import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { getAuthClient } from '../api/authClient'
import { GUEST_USER, isGuest, setGuest } from '../api/guest'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // A returning guest is known synchronously, so demo mode never shows a
  // loading state and never downloads the auth SDK.
  const [user, setUser] = useState(() => (isGuest() ? GUEST_USER : null))
  const [isLoading, setIsLoading] = useState(() => !isGuest())

  useEffect(() => {
    if (isGuest()) return undefined
    let isMounted = true

    // Asking for the session means downloading the auth SDK. Starting that
    // a beat after first paint keeps it from competing with the page's own
    // artwork for bandwidth.
    const whenIdle = window.requestIdleCallback ?? ((run) => setTimeout(run, 1))
    new Promise((resolve) => whenIdle(resolve, { timeout: 1200 }))
      .then(getAuthClient)
      .then((client) => client.getSession())
      .then(({ data }) => {
        // getSession resolves to { session, user }: user is a sibling of
        // session, not nested inside it.
        if (isMounted) setUser(data?.user ?? null)
      })
      .catch(() => {
        if (isMounted) setUser(null)
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const signUp = useCallback(async (email, password, name) => {
    const client = await getAuthClient()
    const { data, error } = await client.signUp.email({ email, password, name })
    if (error) throw new Error(error.message)
    setGuest(false)
    setUser(data.user)
    return data.user
  }, [])

  const signIn = useCallback(async (email, password) => {
    const client = await getAuthClient()
    const { data, error } = await client.signIn.email({ email, password })
    if (error) throw new Error(error.message)
    setGuest(false)
    setUser(data.user)
    return data.user
  }, [])

  const enterDemo = useCallback(() => {
    setGuest(true)
    setUser(GUEST_USER)
    setIsLoading(false)
  }, [])

  const signOut = useCallback(async () => {
    if (isGuest()) {
      setGuest(false)
    } else {
      const client = await getAuthClient()
      await client.signOut()
    }
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, isLoading, signUp, signIn, signOut, enterDemo }),
    [user, isLoading, signUp, signIn, signOut, enterDemo],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
