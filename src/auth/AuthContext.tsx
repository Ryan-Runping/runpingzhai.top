/**
 * AuthContext - 全局用户认证状态管理
 */
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { authApi, type User } from '../api/client'

interface AuthContextValue {
  /** 当前用户（null 表示未登录） */
  user: User | null
  /** 是否正在加载用户状态 */
  loading: boolean
  /** 登录成功后调用 */
  login: (token: string, user: User) => void
  /** 退出登录 */
  logout: () => void
  /** 刷新用户信息 */
  refreshUser: () => Promise<void>
  /** 是否已登录 */
  isLoggedIn: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

const TOKEN_KEY = 'claw-token'
const USER_KEY = 'claw-user'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(USER_KEY)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(true)

  const login = useCallback((token: string, userData: User) => {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(userData))
    setUser(userData)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    try {
      const userData = await authApi.getMe()
      localStorage.setItem(USER_KEY, JSON.stringify(userData))
      setUser(userData)
    } catch {
      // Token 无效，清除
      logout()
    }
  }, [logout])

  // 初始化：检查 Token 有效性
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token) {
      refreshUser().finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [refreshUser])

  // 监听全局登出事件（来自 api client 的 401）
  useEffect(() => {
    const handleLogout = () => logout()
    window.addEventListener('auth:logout', handleLogout)
    return () => window.removeEventListener('auth:logout', handleLogout)
  }, [logout])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        refreshUser,
        isLoggedIn: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
