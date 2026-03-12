import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { devicesApi } from '@/api'
import type { Device, DeviceSettings } from '@/types'

export const useDeviceStore = defineStore('devices', () => {
  const devices = ref<Device[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const onlineDevices = computed(() => devices.value.filter(d => d.status === 'online'))
  const activeDevices = computed(() => devices.value.filter(d => d.is_on && d.status === 'online'))
  const offlineDevices = computed(() => devices.value.filter(d => d.status === 'offline'))

  const devicesByRoom = computed(() => {
    const map = new Map<number | null, Device[]>()
    devices.value.forEach(d => {
      const key = d.room_id
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(d)
    })
    return map
  })

  async function fetchDevices(params?: Record<string, unknown>) {
    loading.value = true
    error.value = null
    try {
      const res = await devicesApi.list(params)
      devices.value = res.data.data || []
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }

  async function toggleDevice(id: number) {
    try {
      const res = await devicesApi.toggle(id)
      const device = devices.value.find(d => d.id === id)
      if (device && res.data.data) {
        device.is_on = res.data.data.is_on
      }
      return res.data
    } catch (e) {
      error.value = (e as Error).message
      throw e
    }
  }

  async function updateSettings(id: number, settings: Partial<DeviceSettings>) {
    try {
      const res = await devicesApi.updateSettings(id, settings)
      const device = devices.value.find(d => d.id === id)
      if (device && res.data.data) {
        device.settings = { ...device.settings, ...res.data.data }
      }
      return res.data
    } catch (e) {
      error.value = (e as Error).message
      throw e
    }
  }

  async function deleteDevice(id: number) {
    try {
      await devicesApi.delete(id)
      devices.value = devices.value.filter(d => d.id !== id)
    } catch (e) {
      error.value = (e as Error).message
      throw e
    }
  }

  return {
    devices, loading, error,
    onlineDevices, activeDevices, offlineDevices, devicesByRoom,
    fetchDevices, toggleDevice, updateSettings, deleteDevice,
  }
})