import axios from 'axios'
import { useAuthStore } from '../store/auth.store'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1'

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para agregar token
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Interceptor para manejar errores de autenticación
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Servicios
export const authService = {
  login: async (email: string, password: string) => {
    const response = await apiClient.post('/auth/login', { email, password })
    return response.data
  },
}

export const studentService = {
  getAll: async () => {
    const response = await apiClient.get('/students')
    return response.data
  },
  getById: async (id: string) => {
    const response = await apiClient.get(`/students/${id}`)
    return response.data
  },
  create: async (data: any) => {
    const response = await apiClient.post('/students', data)
    return response.data
  },
  update: async (id: string, data: any) => {
    const response = await apiClient.put(`/students/${id}`, data)
    return response.data
  },
  delete: async (id: string) => {
    const response = await apiClient.delete(`/students/${id}`)
    return response.data
  },
}

export const dashboardService = {
  getStats: async () => {
    const response = await apiClient.get('/dashboard/stats')
    return response.data
  },
  getBirthdays: async () => {
    const response = await apiClient.get('/dashboard/birthdays')
    return response.data
  },
  getDebtors: async () => {
    const response = await apiClient.get('/dashboard/debtors')
    return response.data
  },
  getStaffInside: async () => {
    const response = await apiClient.get('/dashboard/staff-inside')
    return response.data
  },
}

export const accessService = {
  scan: async (barcode: string) => {
    const response = await apiClient.post('/access/scan', { barcode })
    return response.data
  },
  manual: async (userId: string, type: 'ENTRY' | 'EXIT') => {
    const response = await apiClient.post('/access/manual', { userId, type })
    return response.data
  },
}
