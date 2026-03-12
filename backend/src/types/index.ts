
export type DeviceCategory = 'lighting' | 'climate' | 'security' | 'entertainment' | 'appliance' | 'sensor';
export type DeviceStatus = 'online' | 'offline' | 'error';
export type TriggerType = 'time' | 'sensor' | 'device' | 'manual';
export type AlertType = 'warning' | 'error' | 'info' | 'security';
export type TriggeredBy = 'user' | 'automation' | 'schedule' | 'sensor';

export interface Room {
  id: number;
  name: string;
  icon: string;
  floor: number;
  created_at: Date;
  updated_at: Date;
  device_count?: number;
}

export interface DeviceCapabilities {
  brightness?: boolean;
  color?: boolean;
  colorTemp?: boolean;
  temperature?: boolean;
  humidity?: boolean;
  mode?: boolean;
  fanSpeed?: boolean;
  schedule?: boolean;
  pin?: boolean;
  fingerprint?: boolean;
  log?: boolean;
  motion?: boolean;
  nightVision?: boolean;
  recording?: boolean;
  volume?: boolean;
  channel?: boolean;
  input?: boolean;
  equalizer?: boolean;
  pm25?: boolean;
  filter?: boolean;
  energy?: boolean;
  timer?: boolean;
  sensitivity?: boolean;
  inventory?: boolean;
  program?: boolean;
}

export interface DeviceType {
  id: number;
  name: string;
  category: DeviceCategory;
  icon: string;
  capabilities: DeviceCapabilities;
  created_at: Date;
}

export interface DeviceSettings {
  brightness?: number;
  color?: string;
  colorTemp?: number;
  temperature?: number;
  humidity?: number;
  mode?: string;
  fanSpeed?: string;
  volume?: number;
  pm25?: number;
  motion?: boolean;
  sensitivity?: string;
  autoLock?: boolean;
  autoLockDelay?: number;
  nightVision?: boolean;
  recording?: boolean;
  input?: string;
  channel?: number;
  [key: string]: unknown;
}

export interface Device {
  id: number;
  name: string;
  room_id: number | null;
  device_type_id: number;
  status: DeviceStatus;
  is_on: boolean;
  ip_address: string | null;
  mac_address: string | null;
  firmware_version: string;
  settings: DeviceSettings;
  created_at: Date;
  updated_at: Date;
  // Joined fields
  room_name?: string;
  room_icon?: string;
  type_name?: string;
  type_category?: DeviceCategory;
  type_icon?: string;
  capabilities?: DeviceCapabilities;
}

export interface DeviceLog {
  id: number;
  device_id: number;
  action: string;
  old_value: unknown;
  new_value: unknown;
  triggered_by: TriggeredBy;
  created_at: Date;
  device_name?: string;
}

export interface AutomationAction {
  device_id: number;
  action: string;
  settings?: DeviceSettings;
}

export interface AutomationCondition {
  device_id: number;
  property: string;
  operator: 'eq' | 'ne' | 'gt' | 'lt' | 'gte' | 'lte';
  value: unknown;
}

export interface TriggerConfig {
  time?: string;
  days?: string[];
  device_id?: number;
  property?: string;
  operator?: string;
  value?: unknown;
}

export interface Automation {
  id: number;
  name: string;
  description: string | null;
  is_active: boolean;
  trigger_type: TriggerType;
  trigger_config: TriggerConfig;
  conditions: AutomationCondition[];
  actions: AutomationAction[];
  last_triggered_at: Date | null;
  trigger_count: number;
  created_at: Date;
  updated_at: Date;
}

export interface Scene {
  id: number;
  name: string;
  icon: string;
  color: string;
  actions: AutomationAction[];
  created_at: Date;
  updated_at: Date;
}

export interface Alert {
  id: number;
  device_id: number | null;
  type: AlertType;
  title: string;
  message: string | null;
  is_read: boolean;
  created_at: Date;
  device_name?: string;
}

export interface EnergyLog {
  id: number;
  device_id: number;
  watt_hour: number;
  recorded_at: Date;
  device_name?: string;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: Pagination;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DashboardStats {
  total_devices: number;
  online_devices: number;
  active_devices: number;
  offline_devices: number;
  error_devices: number;
  unread_alerts: number;
  total_rooms: number;
  active_automations: number;
  energy_today: number;
}