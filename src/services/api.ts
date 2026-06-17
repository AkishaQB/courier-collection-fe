import axios from 'axios'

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

export default api
