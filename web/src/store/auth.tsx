import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import type { Teacher } from '@tutoring/shared'
import { api, hasStoredSession } from '@/lib/api'

interface AuthContextValue {
  teacher: Teacher | null
  initializing: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, name: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [teacher, setTeacher] = useState<Teacher | null>(null)
  const [initializing, setInitializing] = useState(true)
  const queryClient = useQueryClient()

  // 새로고침 시 저장된 토큰으로 세션 복원
  useEffect(() => {
    if (!hasStoredSession()) {
      setInitializing(false)
      return
    }
    api.auth
      .me()
      .then(setTeacher)
      .catch(() => api.auth.logout())
      .finally(() => setInitializing(false))
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const { teacher } = await api.auth.login({ email, password })
    setTeacher(teacher)
  }, [])

  const signup = useCallback(
    async (email: string, password: string, name: string) => {
      const { teacher } = await api.auth.signup({ email, password, name })
      setTeacher(teacher)
    },
    [],
  )

  const logout = useCallback(() => {
    api.auth.logout()
    setTeacher(null)
    queryClient.clear()
  }, [queryClient])

  return (
    <AuthContext.Provider value={{ teacher, initializing, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { teacher, initializing } = useAuth()
  const location = useLocation()

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-400">
        불러오는 중...
      </div>
    )
  }
  if (!teacher) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return children
}
