import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'

interface AuthUser {
  id: string
  email: string
  name: string
  role: string
}

interface LoginResponse {
  token: string
  user: AuthUser
}

const TOKEN_KEY = 'couriertrack_token'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY))
  const user = ref<AuthUser | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => !!token.value && !!user.value)

  /**
   * Login with email/password → stores JWT + user info.
   */
  async function login(email: string, password: string): Promise<boolean> {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.post<LoginResponse>('/api/auth/login', {
        email,
        password,
      })
      token.value = data.token
      user.value = data.user
      localStorage.setItem(TOKEN_KEY, data.token)
      return true
    } catch (err: any) {
      error.value =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Login failed'
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * Validate stored token on app startup by calling /api/auth/me.
   */
  async function checkAuth(): Promise<boolean> {
    if (!token.value) return false
    try {
      const { data } = await api.get<AuthUser>('/api/auth/me', {
        headers: { Authorization: `Bearer ${token.value}` },
      })
      user.value = data
      return true
    } catch {
      // Token is invalid or expired — clear it
      logout()
      return false
    }
  }

  /**
   * Clear auth state and redirect to login.
   */
  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem(TOKEN_KEY)
  }

  return { token, user, loading, error, isAuthenticated, login, checkAuth, logout }
})
