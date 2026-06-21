import { create } from 'zustand'
import { authApi } from '../api/client'
import type { User, LoginRequest, RegisterRequest } from '../api/types'

interface AuthState {
  token: string | null
  user: User | null
  loading: boolean
  error: string | null
  isAuthenticated: boolean
  login: (data: LoginRequest) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => void
  clearError: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('token'),
  user: null,
  loading: false,
  error: null,
  isAuthenticated: !!localStorage.getItem('token'),

  login: async (data: LoginRequest) => {
    set({ loading: true, error: null })
    try {
      const response = await authApi.login(data)
      localStorage.setItem('token', response.access_token)
      set({ token: response.access_token, isAuthenticated: true, loading: false })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed'
      set({ error: msg, loading: false })
      throw err
    }
  },

  register: async (data: RegisterRequest) => {
    set({ loading: true, error: null })
    try {
      await authApi.register(data)
      set({ loading: false })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed'
      set({ error: msg, loading: false })
      throw err
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ token: null, user: null, isAuthenticated: false })
  },

  clearError: () => set({ error: null }),
}))
