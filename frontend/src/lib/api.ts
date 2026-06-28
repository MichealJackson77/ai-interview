import axios from 'axios'

const API_BASE_URL = '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/token', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
}

export const resumeAPI = {
  upload: (file: File, targetRole: string) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('target_role', targetRole)
    return api.post('/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

export const interviewAPI = {
  start: (data: any) => api.post('/interview/start', data),
  submitAnswer: (data: any) => api.post('/interview/answer', data),
  getHistory: () => api.get('/interview/history'),
  getFeedback: (id: number) => api.get(`/interview/${id}/feedback`),
}

export const dashboardAPI = {
  getProgress: () => api.get('/dashboard/progress'),
  getStats: () => api.get('/dashboard/stats'),
}

export default api
