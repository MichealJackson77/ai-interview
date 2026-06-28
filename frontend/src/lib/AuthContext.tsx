import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { authAPI } from './api'
import { User } from '../types'

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, fullName: string) => Promise<void>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (token) {
      authAPI.getMe().then((res) => {
        setUser(res.data)
      }).catch(() => {
        localStorage.removeItem('access_token')
      }).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email: string, password: string) => {
    const res = await authAPI.login({ email, password })
    localStorage.setItem('access_token', res.data.access_token)
    const userRes = await authAPI.getMe()
    setUser(userRes.data)
  }

  const register = async (email: string, password: string, fullName: string) => {
    const res = await authAPI.register({ email, password, full_name: fullName })
    localStorage.setItem('access_token', res.data.access_token)
    const userRes = await authAPI.getMe()
    setUser(userRes.data)
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
