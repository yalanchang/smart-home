<template>
  <div class="device-card" :class="{
    'is-on': device.is_on,
    'is-offline': device.status === 'offline',
    'is-error': device.status === 'error',
  }">
    <div class="card-glow" v-if="device.is_on" :style="{ background: glowColor }" />

    <div class="card-top">
      <div class="device-icon-wrap" :style="{ background: iconBg }">
        <AppIcon :name="catIcon" :size="22" :color="catAccent" />
      </div>
      <div class="toggle" :class="{ on: device.is_on }" @click="$emit('toggle', device.id)" />
    </div>

    <div class="card-body">
      <div class="device-name">{{ device.name }}</div>
      <div class="device-type">{{ device.type_name }}</div>
    </div>

    <div class="card-meta">
      <span class="status-dot" :class="device.status" />
      <span class="status-label">{{ statusLabel }}</span>
      <span class="room-chip" v-if="device.room_name">{{ device.room_name }}</span>
    </div>

    <div class="card-values" v-if="device.is_on && values.length">
      <div class="value-chip" v-for="v in values" :key="v.key">
        <AppIcon :name="v.icon" :size="13" color="#94a3b8" />
        <span>{{ v.text }}</span>
      </div>
    </div>

    <div class="card-actions">
      <button class="btn btn-ghost btn-sm" @click="$emit('edit', device)">
        <AppIcon name="settings" :size="14" /> 設定
      </button>
      <button class="btn btn-danger btn-sm btn-icon" @click="$emit('delete', device)">
        <AppIcon name="trash" :size="14" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Device, DeviceCategory } from '../../types'
import AppIcon from '../AppIcon.vue'

const props = defineProps<{ device: Device }>()
defineEmits<{ toggle: [id: number]; edit: [device: Device]; delete: [device: Device] }>()

type CatKey = DeviceCategory

const CAT_ICON: Record<CatKey, string> = {
  lighting: 'lightbulb', climate: 'ac', security: 'lock',
  entertainment: 'tv', appliance: 'plug', sensor: 'sensor',
}
const CAT_BG: Record<CatKey, string> = {
  lighting: 'rgba(251,191,36,0.12)', climate: 'rgba(34,211,238,0.12)',
  security: 'rgba(248,113,113,0.12)', entertainment: 'rgba(167,139,250,0.12)',
  appliance: 'rgba(52,211,153,0.12)', sensor: 'rgba(99,102,241,0.12)',
}
const CAT_ACCENT: Record<CatKey, string> = {
  lighting: '#fbbf24', climate: '#22d3ee', security: '#f87171',
  entertainment: '#a78bfa', appliance: '#34d399', sensor: '#818cf8',
}
const CAT_GLOW: Record<CatKey, string> = {
  lighting: 'radial-gradient(ellipse at top right, rgba(251,191,36,0.07), transparent 60%)',
  climate: 'radial-gradient(ellipse at top right, rgba(34,211,238,0.07), transparent 60%)',
  security: 'radial-gradient(ellipse at top right, rgba(248,113,113,0.07), transparent 60%)',
  entertainment: 'radial-gradient(ellipse at top right, rgba(167,139,250,0.07), transparent 60%)',
  appliance: 'radial-gradient(ellipse at top right, rgba(52,211,153,0.07), transparent 60%)',
  sensor: 'radial-gradient(ellipse at top right, rgba(99,102,241,0.07), transparent 60%)',
}

const cat = computed(() => props.device.type_category as CatKey | undefined)
const catIcon = computed(() => (cat.value ? CAT_ICON[cat.value] : null) ?? 'plug')
const iconBg = computed(() => (cat.value ? CAT_BG[cat.value] : null) ?? 'rgba(99,102,241,0.12)')
const catAccent = computed(() => (cat.value ? CAT_ACCENT[cat.value] : null) ?? '#818cf8')
const glowColor = computed(() => (cat.value ? CAT_GLOW[cat.value] : null) ?? 'none')
const statusLabel = computed(() => ({ online: '在線', offline: '離線', error: '異常' } as Record<string, string>)[props.device.status] ?? '--')

const values = computed(() => {
  const s = props.device.settings
  const r: { key: string; icon: string; text: string }[] = []
  if (s?.brightness !== undefined) r.push({ key: 'b', icon: 'sun', text: `${s.brightness}%` })
  if (s?.temperature !== undefined) r.push({ key: 't', icon: 'thermometer', text: `${s.temperature}°C` })
  if (s?.volume !== undefined) r.push({ key: 'v', icon: 'speaker', text: `${s.volume}` })
  if (s?.fanSpeed !== undefined) r.push({ key: 'f', icon: 'wind', text: String(s.fanSpeed) })
  if (s?.pm25 !== undefined) r.push({ key: 'p', icon: 'wind', text: `PM2.5 ${s.pm25}` })
  return r.slice(0, 3)
})
</script>

<style scoped>
.device-card {
  position: relative; overflow: hidden;
  background: var(--glass);
  backdrop-filter: blur(20px) saturate(1.4);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius);
  padding: 18px;
  transition: all 0.22s;
  display: flex; flex-direction: column; gap: 12px;
}
.device-card:hover { border-color: var(--glass-border-hover); background: var(--glass-hover); transform: translateY(-2px); box-shadow: var(--shadow); }
.device-card.is-on { border-color: rgba(99,102,241,0.22); background: rgba(99,102,241,0.06); }
.device-card.is-offline { opacity: 0.5; }
.device-card.is-error { border-color: rgba(248,113,113,0.25); }

.card-glow { position: absolute; inset: 0; pointer-events: none; z-index: 0; border-radius: var(--radius); }
.card-top { position: relative; z-index: 1; display: flex; justify-content: space-between; align-items: flex-start; }
.device-icon-wrap { width: 46px; height: 46px; border-radius: 14px; display: flex; align-items: center; justify-content: center; }
.card-body { position: relative; z-index: 1; }
.device-name { font-size: 15px; font-weight: 700; margin-bottom: 2px; }
.device-type { font-size: 12px; color: var(--text-muted); }
.card-meta { position: relative; z-index: 1; display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.status-label { font-size: 12px; color: var(--text-secondary); }
.room-chip { font-size: 11px; padding: 2px 8px; border-radius: var(--radius-pill); background: rgba(99,102,241,0.1); color: var(--accent-light); border: 1px solid rgba(99,102,241,0.15); }
.card-values { position: relative; z-index: 1; display: flex; gap: 6px; flex-wrap: wrap; }
.value-chip { display: flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 500; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.07); padding: 3px 9px; border-radius: var(--radius-pill); color: var(--text-secondary); }
.card-actions { position: relative; z-index: 1; display: flex; gap: 8px; }
</style>