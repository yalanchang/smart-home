export type DeviceCategory = 'lighting' | 'climate' | 'security' | 'entertainment' | 'appliance' | 'sensor'
export type DeviceStatus = 'online' | 'offline' | 'error'
export type AlertType = 'warning' | 'error' | 'info' | 'security'
export type TriggerType = 'time' | 'sensor' | 'device' | 'manual'

export interface Room {
  id: number
  name: string
  icon: string
  floor: number
  device_count?: number
  devices?: Device[]
  created_at: string
  updated_at: string
}

export interface DeviceCapabilities {
  brightness?: boolean
  color?: boolean
  colorTemp?: boolean
  temperature?: boolean
  humidity?: boolean
  mode?: boolean
  fanSpeed?: boolean
  volume?: boolean
  pm25?: boolean
  motion?: boolean
  energy?: boolean
  [key: string]: boolean | undefined
}

export interface DeviceSettings {
  brightness?: number
  color?: string
  colorTemp?: number
  temperature?: number
  humidity?: number
  mode?: string
  fanSpeed?: string
  volume?: number
  pm25?: number
  [key: string]: unknown
}

export interface Device {
  id: number
  name: string
  room_id: number | null
  device_type_id: number
  status: DeviceStatus
  is_on: boolean
  ip_address?: string
  mac_address?: string
  firmware_version?: string
  settings: DeviceSettings
  created_at: string
  updated_at: string
  // joined
  room_name?: string
  room_icon?: string
  type_name?: string
  type_category?: DeviceCategory
  type_icon?: string
  capabilities?: DeviceCapabilities
}

export interface DeviceLog {
  id: number
  device_id: number
  action: string
  old_value: unknown
  new_value: unknown
  triggered_by: string
  created_at: string
  device_name?: string
}

export interface AutomationAction {
  device_id: number
  action: string
  settings?: DeviceSettings
}

export interface Scene {
  id: number
  name: string
  icon: string
  color: string
  actions: AutomationAction[]
  created_at: string
  updated_at: string
}

export interface Automation {
  id: number
  name: string
  description?: string
  is_active: boolean
  trigger_type: TriggerType
  trigger_config: Record<string, unknown>
  conditions: unknown[]
  actions: AutomationAction[]
  last_triggered_at?: string
  trigger_count: number
  created_at: string
  updated_at: string
}

export interface Alert {
  id: number
  device_id?: number
  type: AlertType
  title: string
  message?: string
  is_read: boolean
  created_at: string
  device_name?: string
}

export interface DashboardStats {
  total_devices: number
  online_devices: number
  active_devices: number
  offline_devices: number
  error_devices: number
  unread_alerts: number
  total_rooms: number
  active_automations: number
  energy_today: number
}

export interface DashboardData {
  stats: DashboardStats
  recent_logs: DeviceLog[]
  recent_alerts: Alert[]
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  message?: string
  error?: string
  pagination?: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}