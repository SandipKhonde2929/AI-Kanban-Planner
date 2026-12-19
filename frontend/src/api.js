import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
})

api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('kanban_user')
  if (raw) {
    try {
      const { token } = JSON.parse(raw)
      if (token) config.headers.Authorization = `Bearer ${token}`
    } catch {
      localStorage.removeItem('kanban_user')
    }
  }
  return config
})

// Expired or invalid token: clear it and go back to the login page.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || ''
    if (err.response?.status === 401 && !url.includes('/auth/')) {
      localStorage.removeItem('kanban_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  },
)

export function errorMessage(err, fallback = 'Something went wrong. Try again.') {
  return err?.response?.data?.message || (err?.request ? 'Cannot reach the server. Check that the backend is running.' : fallback)
}

export default api
