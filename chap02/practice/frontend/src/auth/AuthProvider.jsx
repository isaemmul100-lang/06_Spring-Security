import { useEffect, useMemo, useState } from 'react'
import AuthContext from './auth-context.js'
import { clearStoreAuth, decodeToken, getAccessToken, storeAccessToken, MEMBER_KEY } from '../api/tokenStorage.js'

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = getAccessToken()
    if (!token) return null
    try {
      const saved = localStorage.getItem(MEMBER_KEY)
      return saved ? JSON.parse(saved) : decodeToken(token)
    } catch {
      clearStoreAuth()
      return null
    }
  })
  useEffect(() => {
    const handleExpired = () => setUser(null)
    window.addEventListener('auth:expired', handleExpired)
    return () => window.removeEventListener('auth:expired', handleExpired)
  }, [])
  function signIn(account) {
    if (account?.accessToken) storeAccessToken(account.accessToken)
    const nextUser = account?.member ?? account?.user ?? account
    if (nextUser) localStorage.setItem(MEMBER_KEY, JSON.stringify(nextUser))
    setUser(nextUser)
  }
  function signOut() { clearStoreAuth(); setUser(null) }
  const roles = user?.roles ?? user?.authorities ?? (user?.role ? [user.role] : [])
  const canGenerateQuizzes = roles.some((role) => {
    const value = typeof role === 'string' ? role : role?.authority ?? role?.name
    return value === 'ADMIN' || value === 'ROLE_ADMIN'
  })
  const value = useMemo(() => ({ user, signIn, signOut, canGenerateQuizzes }), [user, canGenerateQuizzes])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
