import axios from 'axios'
import router from '@/router'

const TOKEN_KEY = 'couriertrack_token'

// In development, Vite's proxy (configured in vite.config.ts) forwards
// /api/* requests to the backend. We use a relative base URL so requests
// go through the proxy and avoid CORS issues.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// ─── Request Interceptor: attach JWT ─────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ─── Response Interceptor: auto-logout on 401 ───────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Don't redirect if already on login or track page
      const path = router.currentRoute.value.path
      if (path !== '/login' && path !== '/track') {
        localStorage.removeItem(TOKEN_KEY)
        router.push('/login')
      }
    }
    return Promise.reject(error)
  },
)

export default api
