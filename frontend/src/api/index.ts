import axios from 'axios'
import type { ApiResponse, Device, DeviceSettings, Room, Scene, Automation, Alert, DashboardData } from '@/types'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  res => res,
  err => {
    const msg = err.response?.data?.error || err.message || '連線失敗'
    console.error('[API Error]', msg)
    return Promise.reject(new Error(msg))
  }
)

// Dashboard
export const dashboardApi = {
  get: () => api.get<ApiResponse<DashboardData>>('/dashboard'),
}

// Rooms
export const roomsApi = {
  list: () => api.get<ApiResponse<Room[]>>('/rooms'),
  get: (id: number) => api.get<ApiResponse<Room>>(`/rooms/${id}`),
  create: (data: Partial<Room>) => api.post<ApiResponse<{ id: number }>>('/rooms', data),
  update: (id: number, data: Partial<Room>) => api.put<ApiResponse>(`/rooms/${id}`, data),
  delete: (id: number) => api.delete<ApiResponse>(`/rooms/${id}`),
}

// Devices
export const devicesApi = {
  list: (params?: Record<string, unknown>) => api.get<ApiResponse<Device[]>>('/devices', { params }),
  get: (id: number) => api.get<ApiResponse<Device>>(`/devices/${id}`),
  create: (data: Partial<Device>) => api.post<ApiResponse<{ id: number }>>('/devices', data),
  update: (id: number, data: Partial<Device>) => api.put<ApiResponse>(`/devices/${id}`, data),
  delete: (id: number) => api.delete<ApiResponse>(`/devices/${id}`),
  toggle: (id: number) => api.patch<ApiResponse<{ is_on: boolean }>>(`/devices/${id}/toggle`),
  updateSettings: (id: number, settings: Partial<DeviceSettings>) => api.patch<ApiResponse<DeviceSettings>>(`/devices/${id}/settings`, settings),
  logs: (id: number, params?: Record<string, unknown>) => api.get(`/devices/${id}/logs`, { params }),
}

// Scenes
export const scenesApi = {
  list: () => api.get<ApiResponse<Scene[]>>('/scenes'),
  create: (data: Partial<Scene>) => api.post<ApiResponse<{ id: number }>>('/scenes', data),
  update: (id: number, data: Partial<Scene>) => api.put<ApiResponse>(`/scenes/${id}`, data),
  delete: (id: number) => api.delete<ApiResponse>(`/scenes/${id}`),
  activate: (id: number) => api.post<ApiResponse>(`/scenes/${id}/activate`),
}

// Automations
export const automationsApi = {
  list: () => api.get<ApiResponse<Automation[]>>('/automations'),
  create: (data: Partial<Automation>) => api.post<ApiResponse<{ id: number }>>('/automations', data),
  update: (id: number, data: Partial<Automation>) => api.put<ApiResponse>(`/automations/${id}`, data),
  delete: (id: number) => api.delete<ApiResponse>(`/automations/${id}`),
}

// Alerts
export const alertsApi = {
  list: (params?: Record<string, unknown>) => api.get<ApiResponse<Alert[]>>('/alerts', { params }),
  markRead: (id: number | 'all') => api.patch<ApiResponse>(`/alerts/${id}/read`),
  delete: (id: number) => api.delete<ApiResponse>(`/alerts/${id}`),
}

export default api