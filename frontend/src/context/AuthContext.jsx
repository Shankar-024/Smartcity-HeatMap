import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../api/index'

const Ctx = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('sc_user')) } catch { return null } })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (localStorage.getItem('sc_token')) {
      authAPI.getMe()
        .then(r => { setUser(r.data.user); localStorage.setItem('sc_user', JSON.stringify(r.data.user)) })
        .catch(() => { localStorage.removeItem('sc_token'); localStorage.removeItem('sc_user'); setUser(null) })
        .finally(() => setLoading(false))
    } else setLoading(false)
  }, [])

  const save = (token, user) => {
    localStorage.setItem('sc_token', token)
    localStorage.setItem('sc_user', JSON.stringify(user))
    setUser(user)
  }

  const login = async creds => { const r = await authAPI.login(creds); save(r.data.token, r.data.user); return r.data.user }
  const registerUser = async d => { const r = await authAPI.registerUser(d); save(r.data.token, r.data.user); return r.data.user }
  const registerAdmin = async d => { const r = await authAPI.registerAdmin(d); save(r.data.token, r.data.user); return r.data.user }

  const logout = useCallback(() => {
    localStorage.removeItem('sc_token')
    localStorage.removeItem('sc_user')
    setUser(null)
  }, [])

  return (
    <Ctx.Provider value={{ user, loading, login, registerUser, registerAdmin, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </Ctx.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
