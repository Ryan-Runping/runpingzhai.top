/**
 * API 客户端 - 统一请求封装
 * 自动附加 JWT Token，处理通用错误
 */

const API_BASE = import.meta.env.VITE_API_BASE || '/api'

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem('claw-token')
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken()
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    })

    // 如果 Token 过期，清除登录状态
    if (res.status === 401) {
      localStorage.removeItem('claw-token')
      localStorage.removeItem('claw-user')
      // 触发全局事件通知 AuthContext
      window.dispatchEvent(new CustomEvent('auth:logout'))
      throw new Error('登录已过期，请重新登录')
    }

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.error || `请求失败 (${res.status})`)
    }

    return data as T
  }

  get<T>(path: string) {
    return this.request<T>(path, { method: 'GET' })
  }

  post<T>(path: string, body?: unknown) {
    return this.request<T>(path, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  put<T>(path: string, body?: unknown) {
    return this.request<T>(path, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  delete<T>(path: string) {
    return this.request<T>(path, { method: 'DELETE' })
  }
}

export const api = new ApiClient()

// ==================== Auth API ====================
export interface User {
  id: number
  email: string
  nickname: string
  avatarUrl: string | null
}

export interface LoginResponse {
  token: string
  user: User
}

export const authApi = {
  sendCode: (email: string) =>
    api.post<{ message: string; expiresIn: number }>('/auth/send-code', { email }),

  verifyCode: (email: string, code: string) =>
    api.post<LoginResponse>('/auth/verify-code', { email, code }),

  getMe: () => api.get<User>('/auth/me'),

  updateMe: (data: { nickname?: string; avatarUrl?: string }) =>
    api.put<User>('/auth/me', data),
}

// ==================== Banks API ====================
export interface BankListItem {
  id: number
  title: string
  description: string | null
  gameType: string
  subject: string
  gradeLevel: string
  questionCount: number
  isPublic: boolean
  createdAt: string
  updatedAt?: string
  isOwner?: boolean
}

export interface BankDetail extends BankListItem {
  questions: unknown[]
}

export const banksApi = {
  list: () => api.get<BankListItem[]>('/banks'),

  getById: (id: number) => api.get<BankDetail>(`/banks/${id}`),

  create: (data: {
    title: string
    description?: string
    gameType: string
    subject?: string
    gradeLevel?: string
    questions: unknown[]
    isPublic?: boolean
  }) => api.post<BankListItem>('/banks', data),

  update: (id: number, data: Partial<{
    title: string
    description: string
    gameType: string
    subject: string
    gradeLevel: string
    questions: unknown[]
    isPublic: boolean
  }>) => api.put<BankListItem>(`/banks/${id}`, data),

  delete: (id: number) => api.delete<{ message: string }>(`/banks/${id}`),

  listPublic: (params?: { gameType?: string; subject?: string; gradeLevel?: string }) => {
    const query = new URLSearchParams()
    if (params?.gameType) query.set('gameType', params.gameType)
    if (params?.subject) query.set('subject', params.subject)
    if (params?.gradeLevel) query.set('gradeLevel', params.gradeLevel)
    const qs = query.toString()
    return api.get<BankListItem[]>(`/banks/public${qs ? `?${qs}` : ''}`)
  },
}
