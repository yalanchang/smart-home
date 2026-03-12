<template>
  <div class="dashboard">

    <!-- Header -->
    <div class="dash-header">
      <div>
        <div class="clock">{{ currentTime }}</div>
        <h1 class="greeting">{{ greeting }}，歡迎回家</h1>
        <p class="greeting-sub">{{ activeCount }} 台設備運行中・{{ roomCount }} 個房間</p>
      </div>
      <div class="header-sensors">
        <div class="sensor-pill">
          <div class="sensor-icon-wrap cyan"><AppIcon name="thermometer" :size="20" color="#22d3ee" /></div>
          <div><div class="sensor-val">{{ sensorTemp }}°C</div><div class="sensor-lbl">室內溫度</div></div>
        </div>
        <div class="sensor-pill">
          <div class="sensor-icon-wrap blue"><AppIcon name="wind" :size="20" color="#818cf8" /></div>
          <div><div class="sensor-val">{{ sensorHumidity }}%</div><div class="sensor-lbl">室內濕度</div></div>
        </div>
      </div>
    </div>

    <!-- Scenes -->
    <section class="dash-section">
      <div class="section-label">快速場景</div>
      <div class="scenes-row">
        <button v-for="scene in scenes" :key="scene.id"
          class="scene-pill" :class="{ activating: activatingScene === scene.id }"
          :style="{ '--sc': scene.color }" @click="activateScene(scene)">
          <AppIcon :name="sceneIcon(scene.icon)" :size="17" color="currentColor" />
          <span>{{ scene.name }}</span>
        </button>
      </div>
    </section>

    <!-- iOS Control Center -->
    <section class="dash-section">
      <div class="section-label">概覽</div>
      <div class="cc-grid">
        <div class="cc-tile cc-tile-big glass-tile">
          <div class="cc-label">今日用電</div>
          <svg viewBox="0 0 100 100" class="energy-ring">
            <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="7"/>
            <circle cx="50" cy="50" r="38" fill="none" stroke="url(#eg)" stroke-width="7"
              stroke-linecap="round"
              :stroke-dasharray="`${energyPercent * 2.387} 238.7`"
              stroke-dashoffset="59.7" transform="rotate(-90 50 50)"/>
            <defs>
              <linearGradient id="eg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#6366f1"/><stop offset="100%" stop-color="#22d3ee"/>
              </linearGradient>
            </defs>
            <text x="50" y="47" text-anchor="middle" fill="#f8fafc" font-size="15" font-weight="700" font-family="Inter">{{ energyKwh }}</text>
            <text x="50" y="60" text-anchor="middle" fill="#64748b" font-size="8" font-family="Inter">kWh</text>
          </svg>
          <div class="energy-row">
            <div class="energy-stat"><span class="e-val" style="color:#34d399">{{ onlineCount }}</span><span class="e-lbl">在線</span></div>
            <div class="energy-stat"><span class="e-val" style="color:#818cf8">{{ activeCount }}</span><span class="e-lbl">運行</span></div>
            <div class="energy-stat"><span class="e-val" style="color:#f87171">{{ stats?.error_devices ?? 0 }}</span><span class="e-lbl">異常</span></div>
          </div>
        </div>

        <div class="cc-tile glass-tile" v-for="s in ccStats" :key="s.label" :style="{ '--tc': s.color }">
          <div class="cc-icon-wrap"><AppIcon :name="s.icon" :size="20" :color="s.color" /></div>
          <div class="cc-val">{{ s.value }}</div>
          <div class="cc-label">{{ s.label }}</div>
          <div class="cc-bar"><div class="cc-fill" :style="{ width: s.pct + '%' }" /></div>
        </div>
      </div>
    </section>

    <!-- Rooms -->
    <section class="dash-section">
      <div class="section-label">
        房間設備 <span class="lbl-badge">{{ totalDevices }} 台</span>
      </div>
      <div v-if="loadingDevices" class="loading-hint">載入中...</div>
      <div class="rooms-stack" v-else>
        <div v-for="room in roomsWithDevices" :key="room.id" class="room-card glass-tile">
          <div class="room-header" @click="toggleRoom(room.id)">
            <div class="room-left">
              <div class="room-icon-wrap"><AppIcon :name="roomIcon(room.icon)" :size="18" color="#94a3b8" /></div>
              <span class="room-name">{{ room.name }}</span>
              <span class="room-badge">{{ room.devices.length }}</span>
            </div>
            <div class="room-right">
              <span class="room-on" v-if="activeInRoom(room.devices) > 0">
                {{ activeInRoom(room.devices) }} 台開啟
              </span>
              <AppIcon name="scenes" :size="16" color="#475569"
                class="chevron" :class="{ open: expandedRooms.has(room.id) }" />
            </div>
          </div>
          <Transition name="slide">
            <div class="device-ios-grid" v-if="expandedRooms.has(room.id)">
              <div v-for="d in room.devices" :key="d.id"
                class="ios-tile" :class="{ 'ios-on': d.is_on, 'ios-offline': d.status === 'offline' }"
                @click="toggleDevice(d)">
                <div class="ios-top">
                  <div class="ios-icon" :style="{ background: CAT_BG[d.type_category as CatKey] ?? CAT_BG.sensor }">
                    <AppIcon :name="CAT_ICON[d.type_category as CatKey] ?? 'plug'" :size="18"
                      :color="CAT_ACCENT[d.type_category as CatKey] ?? '#818cf8'" />
                  </div>
                  <div class="ios-toggle" :class="{ on: d.is_on }" @click.stop="toggleDevice(d)">
                    <div class="ios-knob" />
                  </div>
                </div>
                <div class="ios-name">{{ d.name }}</div>
                <div class="ios-val accent" v-if="d.is_on && tileVal(d)">{{ tileVal(d) }}</div>
                <div class="ios-val muted" v-else>{{ d.status === 'offline' ? '離線' : '關閉' }}</div>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </section>

    <!-- Activity -->
    <section class="dash-section">
      <div class="section-label">最近操作</div>
      <div class="activity-stack">
        <div v-for="log in recentLogs" :key="log.id" class="act-row glass-tile">
          <div class="act-dot" :class="log.action.includes('on') ? 'on' : 'off'" />
          <div class="act-body">
            <span class="act-name">{{ log.device_name }}</span>
            <span class="act-verb">{{ fmtAction(log.action) }}</span>
          </div>
          <span class="act-time">{{ fmtTime(log.created_at) }}</span>
        </div>
      </div>
    </section>

    <Transition name="fade">
      <div class="toast" v-if="toast" :class="toast.type">
        {{ toast.msg }}
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { dashboardApi, devicesApi, scenesApi } from '../api'
import type { DashboardStats, Device, Scene, DeviceLog, DeviceCategory } from '../types'
import AppIcon from '../components/AppIcon.vue'

type CatKey = DeviceCategory

const CAT_ICON: Record<CatKey, string> = { lighting:'lightbulb', climate:'ac', security:'lock', entertainment:'tv', appliance:'plug', sensor:'sensor' }
const CAT_BG: Record<CatKey, string> = { lighting:'rgba(251,191,36,0.12)', climate:'rgba(34,211,238,0.12)', security:'rgba(248,113,113,0.12)', entertainment:'rgba(167,139,250,0.12)', appliance:'rgba(52,211,153,0.12)', sensor:'rgba(99,102,241,0.12)' }
const CAT_ACCENT: Record<CatKey, string> = { lighting:'#fbbf24', climate:'#22d3ee', security:'#f87171', entertainment:'#a78bfa', appliance:'#34d399', sensor:'#818cf8' }

const stats = ref<DashboardStats | null>(null)
const allDevices = ref<Device[]>([])
const scenes = ref<Scene[]>([])
const recentLogs = ref<DeviceLog[]>([])
const loadingDevices = ref(true)
const activatingScene = ref<number | null>(null)
const expandedRooms = ref<Set<number>>(new Set())
const toast = ref<{ msg: string; type: string } | null>(null)
const currentTime = ref('')
let clockTimer: ReturnType<typeof setInterval>

const onlineCount = computed(() => allDevices.value.filter(d => d.status === 'online').length)
const activeCount = computed(() => allDevices.value.filter(d => d.is_on).length)
const totalDevices = computed(() => allDevices.value.length)
const roomCount = computed(() => new Set(allDevices.value.map(d => d.room_id).filter(Boolean)).size)
const sensorTemp = computed(() => allDevices.value.find(d => d.type_category === 'sensor' && d.settings?.temperature)?.settings?.temperature ?? '--')
const sensorHumidity = computed(() => allDevices.value.find(d => d.type_category === 'sensor' && d.settings?.humidity)?.settings?.humidity ?? '--')
const energyKwh = computed(() => ((stats.value?.energy_today ?? 0) / 1000).toFixed(1))
const energyPercent = computed(() => Math.min(Number(energyKwh.value) / 20 * 100, 100))
const greeting = computed(() => { const h = new Date().getHours(); return h < 12 ? '早安' : h < 18 ? '午安' : '晚安' })

const ccStats = computed(() => [
  { icon: 'online', label: '在線設備', value: onlineCount.value, pct: onlineCount.value / Math.max(totalDevices.value,1)*100, color: '#34d399' },
  { icon: 'zap', label: '運行中', value: activeCount.value, pct: activeCount.value / Math.max(onlineCount.value,1)*100, color: '#818cf8' },
  { icon: 'rooms', label: '房間數', value: stats.value?.total_rooms ?? 0, pct: 100, color: '#22d3ee' },
  { icon: 'automation', label: '自動化', value: stats.value?.active_automations ?? 0, pct: 80, color: '#a78bfa' },
  { icon: 'bell', label: '未讀通知', value: stats.value?.unread_alerts ?? 0, pct: stats.value?.unread_alerts ? 55 : 0, color: '#fbbf24' },
])

interface RoomGroup { id: number; name: string; icon: string; devices: Device[] }
const roomsWithDevices = computed<RoomGroup[]>(() => {
  const map = new Map<number, RoomGroup>()
  allDevices.value.forEach(d => {
    if (!d.room_id) return
    if (!map.has(d.room_id)) map.set(d.room_id, { id: d.room_id, name: d.room_name||'房間', icon: d.room_icon||'home', devices: [] })
    map.get(d.room_id)!.devices.push(d)
  })
  return Array.from(map.values())
})

const ROOM_ICON: Record<string, string> = { sofa:'sofa', bed:'bed', 'chef-hat':'lightbulb', bath:'bath', 'book-open':'book', star:'star', home:'rooms', car:'car' }
const SCENE_ICON: Record<string, string> = { home:'home', 'log-out':'logout', moon:'moon', film:'film', zap:'zap', sun:'sun', star:'star', music:'speaker' }
const roomIcon = (k: string) => ROOM_ICON[k] ?? 'rooms'
const sceneIcon = (k: string) => SCENE_ICON[k] ?? 'zap'

const toggleRoom = (id: number) => { expandedRooms.value.has(id) ? expandedRooms.value.delete(id) : expandedRooms.value.add(id) }
const activeInRoom = (devices: Device[]) => devices.filter(d => d.is_on).length

const toggleDevice = async (device: Device) => {
  if (device.status === 'offline') return
  try {
    const res = await devicesApi.toggle(device.id)
    if (res.data.data) device.is_on = res.data.data.is_on
    showToast(`${device.name} 已${device.is_on ? '開啟' : '關閉'}`, 'success')
  } catch { showToast('操作失敗', 'error') }
}

const activateScene = async (scene: Scene) => {
  activatingScene.value = scene.id
  try {
    await scenesApi.activate(scene.id)
    showToast(`場景「${scene.name}」已啟動`, 'success')
    const res = await devicesApi.list()
    allDevices.value = res.data.data || []
  } finally { activatingScene.value = null }
}

const showToast = (msg: string, type = 'success') => { toast.value = { msg, type }; setTimeout(() => toast.value = null, 2500) }

const tileVal = (d: Device) => {
  const s = d.settings
  if (s?.temperature !== undefined) return `${s.temperature}°C`
  if (s?.brightness !== undefined) return `${s.brightness}%`
  if (s?.volume !== undefined) return `音量 ${s.volume}`
  if (s?.pm25 !== undefined) return `PM2.5 ${s.pm25}`
  if (s?.humidity !== undefined) return `${s.humidity}%`
  return ''
}

const fmtAction = (a: string) => ({ turn_on:'已開啟', turn_off:'已關閉', update_settings:'設定已更新', unlock:'已解鎖', lock:'已上鎖' } as Record<string,string>)[a] ?? a
const fmtTime = (iso: string) => {
  const d = Date.now() - new Date(iso).getTime()
  if (d < 60000) return '剛剛'
  if (d < 3600000) return `${Math.floor(d/60000)}分前`
  if (d < 86400000) return `${Math.floor(d/3600000)}時前`
  return new Date(iso).toLocaleDateString('zh-TW',{month:'numeric',day:'numeric'})
}

onMounted(async () => {
  currentTime.value = new Date().toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit',hour12:false})
  clockTimer = setInterval(() => { currentTime.value = new Date().toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit',hour12:false}) }, 1000)
  loadingDevices.value = true
  try {
    const [dashRes, scenesRes, devRes] = await Promise.all([dashboardApi.get(), scenesApi.list(), devicesApi.list()])
    stats.value = dashRes.data.data?.stats ?? null
    recentLogs.value = dashRes.data.data?.recent_logs ?? []
    scenes.value = scenesRes.data.data ?? []
    allDevices.value = devRes.data.data || []
    roomsWithDevices.value.forEach(r => expandedRooms.value.add(r.id))
  } finally { loadingDevices.value = false }
})
onUnmounted(() => clearInterval(clockTimer))
</script>

<style scoped>
.dashboard { max-width:100%; padding-bottom: 80px; }

.glass-tile {
  background: var(--glass);
  backdrop-filter: blur(20px) saturate(1.4);
  -webkit-backdrop-filter: blur(20px) saturate(1.4);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius);
  transition: all 0.2s;
}
.glass-tile:hover { border-color: var(--glass-border-hover); background: var(--glass-hover); }

/* Header */
.dash-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 44px; gap: 20px; flex-wrap: wrap; }
.clock { font-size: 13px; color: var(--text-muted); font-family: 'JetBrains Mono',monospace; margin-bottom: 6px; }
.greeting { font-size: 30px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 6px; }
.greeting-sub { font-size: 14px; color: var(--text-secondary); }
.header-sensors { display: flex; gap: 12px; }
.sensor-pill { display: flex; align-items: center; gap: 14px; padding: 14px 20px; border-radius: 18px; background: var(--glass); backdrop-filter: blur(20px); border: 1px solid var(--glass-border); min-width: 130px; }
.sensor-icon-wrap { width: 38px; height: 38px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
.sensor-icon-wrap.cyan { background: rgba(34,211,238,0.1); }
.sensor-icon-wrap.blue { background: rgba(99,102,241,0.1); }
.sensor-val { font-size: 20px; font-weight: 700; }
.sensor-lbl { font-size: 11px; color: var(--text-muted); margin-top: 1px; }

.dash-section { margin-bottom: 44px; }
.section-label { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 14px; display: flex; align-items: center; gap: 10px; }
.lbl-badge { font-size: 10px; padding: 2px 8px; border-radius: var(--radius-pill); background: rgba(99,102,241,0.12); color: var(--accent-light); text-transform: none; letter-spacing: 0; }

/* Scenes */
.scenes-row { display: flex; gap: 10px; flex-wrap: wrap; }
.scene-pill { display: flex; align-items: center; gap: 9px; padding: 11px 20px; border-radius: var(--radius-pill); border: 1px solid color-mix(in srgb, var(--sc) 28%, transparent); background: color-mix(in srgb, var(--sc) 10%, rgba(255,255,255,0.03)); color: var(--text-primary); font-family: inherit; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.2s; backdrop-filter: blur(12px); }
.scene-pill:hover { transform: translateY(-2px); box-shadow: 0 8px 24px color-mix(in srgb, var(--sc) 25%, transparent); background: color-mix(in srgb, var(--sc) 18%, rgba(255,255,255,0.04)); }
.scene-pill.activating { opacity: 0.6; pointer-events: none; }
.spin { animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* CC Grid */
.cc-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px}
.cc-tile { padding: 18px 16px; border-radius: 18px; display: flex; flex-direction: column; gap: 6px; position: relative; overflow: hidden; }
.cc-tile::before { content:''; position:absolute; top:0; right:0; width:60px; height:60px; background: radial-gradient(circle, color-mix(in srgb, var(--tc,#6366f1) 18%, transparent), transparent 70%); border-radius: 50%; }
.cc-tile-big { grid-row: span 2; align-items: center; justify-content: center; text-align: center; gap: 10px; }
.cc-icon-wrap { width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; border-radius: 10px; background: color-mix(in srgb, var(--tc,#6366f1) 12%, transparent); }
.cc-val { font-size: 30px; font-weight: 800; letter-spacing: -0.5px; color: var(--tc, var(--text-primary)); line-height: 1; }
.cc-label { font-size: 12px; color: var(--text-secondary); font-weight: 500; }
.cc-bar { height: 3px; background: rgba(255,255,255,0.06); border-radius: 3px; margin-top: 4px; overflow: hidden; }
.cc-fill { height: 100%; background: var(--tc, var(--accent)); border-radius: 3px; transition: width 0.8s ease; }
.energy-ring { width: 110px; height: 110px; }
.energy-row { display: flex; gap: 16px; }
.energy-stat { display: flex; flex-direction: column; align-items: center; gap: 1px; }
.e-val { font-size: 18px; font-weight: 700; }
.e-lbl { font-size: 10px; color: var(--text-muted); }

/* Rooms */
.loading-hint { text-align: center; padding: 32px; color: var(--text-muted); font-size: 14px; }
.rooms-stack { display: flex; flex-direction: column; gap: 10px; }
.room-card { overflow: hidden; }
.room-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; cursor: pointer; user-select: none; }
.room-left { display: flex; align-items: center; gap: 12px; }
.room-icon-wrap { width: 36px; height: 36px; border-radius: 10px; background: rgba(255,255,255,0.05); display: flex; align-items: center; justify-content: center; }
.room-name { font-size: 16px; font-weight: 700; }
.room-badge { font-size: 11px; padding: 2px 8px; border-radius: var(--radius-pill); background: rgba(255,255,255,0.07); color: var(--text-muted); }
.room-right { display: flex; align-items: center; gap: 10px; }
.room-on { font-size: 12px; color: var(--green); font-weight: 600; }
.chevron { transition: transform 0.22s; }
.chevron.open { transform: rotate(90deg); }

.device-ios-grid { display: grid; grid-template-columns: repeat(auto-fill,minmax(140px,1fr)); gap: 10px; padding: 0 16px 16px; }
.ios-tile { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; padding: 14px 12px; cursor: pointer; transition: all 0.2s; user-select: none; display: flex; flex-direction: column; gap: 10px; }
.ios-tile:hover { background: rgba(255,255,255,0.07); transform: scale(1.02); }
.ios-tile.ios-on { background: rgba(99,102,241,0.1); border-color: rgba(99,102,241,0.25); box-shadow: 0 4px 20px rgba(99,102,241,0.1); }
.ios-tile.ios-offline { opacity: 0.4; cursor: not-allowed; }
.ios-top { display: flex; justify-content: space-between; align-items: center; }
.ios-icon { width: 38px; height: 38px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
.ios-toggle { width: 36px; height: 20px; border-radius: var(--radius-pill); background: rgba(255,255,255,0.1); position: relative; cursor: pointer; transition: background 0.22s; border: 1px solid rgba(255,255,255,0.06); flex-shrink: 0; }
.ios-toggle.on { background: var(--accent); box-shadow: 0 0 12px var(--accent-glow); border-color: transparent; }
.ios-knob { position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: white; transition: transform 0.22s cubic-bezier(0.4,0,0.2,1); box-shadow: 0 1px 4px rgba(0,0,0,0.3); }
.ios-toggle.on .ios-knob { transform: translateX(16px); }
.ios-name { font-size: 13px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ios-val { font-size: 12px; font-weight: 600; }
.ios-val.accent { color: var(--accent-light); }
.ios-val.muted { color: var(--text-muted); }

/* Activity */
.activity-stack { display: flex; flex-direction: column; gap: 7px; }
.act-row { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px; }
.act-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.act-dot.on { background: var(--green); box-shadow: 0 0 8px var(--green); }
.act-dot.off { background: var(--text-muted); }
.act-body { flex: 1; font-size: 14px; display: flex; gap: 7px; align-items: center; flex-wrap: wrap; }
.act-name { font-weight: 700; }
.act-verb { color: var(--text-secondary); }
.act-time { font-size: 12px; color: var(--text-muted); white-space: nowrap; }

.toast { position: fixed; top: 32px; left: 50%; transform: translateX(-50%); padding: 11px 22px; border-radius: var(--radius-pill); font-size: 14px; font-weight: 600; backdrop-filter: blur(20px); box-shadow: var(--shadow-lg); z-index: 300; white-space: nowrap; display: flex; align-items: center; gap: 8px; }
.toast.success { background: rgba(52,211,153,0.12); border: 1px solid rgba(52,211,153,0.3); color: var(--green); }
.toast.error { background: rgba(248,113,113,0.12); border: 1px solid rgba(248,113,113,0.3); color: var(--red); }

.slide-enter-active, .slide-leave-active { transition: all 0.25s ease; overflow: hidden; }
.slide-enter-from, .slide-leave-to { opacity: 0; max-height: 0; }
.slide-enter-to, .slide-leave-from { opacity: 1; max-height: 1400px; }
</style>