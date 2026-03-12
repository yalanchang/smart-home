<template>
    <div>
      <div class="page-header">
        <div>
          <h1 class="page-title">通知記錄</h1>
          <p class="page-subtitle">{{ unreadCount }} 則未讀通知</p>
        </div>
        <button v-if="unreadCount" class="btn btn-ghost btn-sm" @click="markAllRead">全部標為已讀</button>
      </div>
  
      <div class="alerts-list">
        <div
          v-for="alert in alerts"
          :key="alert.id"
          class="alert-card"
          :class="[alert.type, { unread: !alert.is_read }]"
        >
          <div class="alert-indicator" />
          <div class="alert-icon">{{ alertIcon(alert.type) }}</div>
          <div class="alert-body">
            <div class="alert-title">{{ alert.title }}</div>
            <div class="alert-message text-sm text-muted" v-if="alert.message">{{ alert.message }}</div>
            <div class="alert-footer">
              <span class="alert-time text-xs text-muted">{{ formatTime(alert.created_at) }}</span>
              <span v-if="alert.device_name" class="device-tag">{{ alert.device_name }}</span>
              <span class="type-tag" :class="alert.type">{{ typeLabel(alert.type) }}</span>
            </div>
          </div>
          <div class="alert-actions">
            <button v-if="!alert.is_read" class="btn btn-ghost btn-sm" @click="markRead(alert)">已讀</button>
            <button class="btn btn-danger btn-sm" @click="handleDelete(alert)">刪除</button>
          </div>
        </div>
        <div v-if="!alerts.length" class="empty-state">
          <div class="icon">🔔</div>
          <p>目前沒有通知記錄</p>
        </div>
      </div>
    </div>
  </template>
  
  <script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { alertsApi } from '@/api'
  import type { Alert, AlertType } from '@/types'
  
  const alerts = ref<Alert[]>([])
  const unreadCount = computed(() => alerts.value.filter(a => !a.is_read).length)
  
  const alertIcon = (type: AlertType) => ({ warning: '⚠️', error: '❌', info: 'ℹ️', security: '🔐' }[type])
  const typeLabel = (type: AlertType) => ({ warning: '警告', error: '錯誤', info: '資訊', security: '安全' }[type])
  
  const formatTime = (iso: string) => {
    const d = new Date(iso)
    const diff = Date.now() - d.getTime()
    if (diff < 60000) return '剛剛'
    if (diff < 3600000) return `${Math.floor(diff / 60000)} 分鐘前`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小時前`
    return d.toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  }
  
  const markRead = async (alert: Alert) => {
    await alertsApi.markRead(alert.id)
    alert.is_read = true
  }
  
  const markAllRead = async () => {
    await alertsApi.markRead('all')
    alerts.value.forEach(a => a.is_read = true)
  }
  
  const handleDelete = async (alert: Alert) => {
    await alertsApi.delete(alert.id)
    alerts.value = alerts.value.filter(a => a.id !== alert.id)
  }
  
  onMounted(async () => {
    const res = await alertsApi.list()
    alerts.value = res.data.data || []
  })
  </script>
  
  <style scoped>
  .alerts-list { display: flex; flex-direction: column; gap: 10px; }
  .alert-card {
    display: flex; align-items: flex-start; gap: 14px;
    background: var(--bg-card); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 16px;
    transition: all 0.2s; position: relative; overflow: hidden;
  }
  .alert-card.unread { background: var(--bg-card-hover); }
  .alert-card:hover { border-color: var(--border-hover); }
  
  .alert-indicator {
    position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
    border-radius: 3px 0 0 3px;
  }
  .alert-card.warning .alert-indicator { background: var(--yellow); }
  .alert-card.error .alert-indicator { background: var(--red); }
  .alert-card.info .alert-indicator { background: var(--accent); }
  .alert-card.security .alert-indicator { background: var(--pink); }
  
  .alert-icon { font-size: 22px; flex-shrink: 0; padding-left: 6px; }
  .alert-body { flex: 1; min-width: 0; }
  .alert-title { font-weight: 600; font-size: 15px; margin-bottom: 4px; }
  .alert-message { margin-bottom: 8px; }
  .alert-footer { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  
  .device-tag {
    font-size: 11px; padding: 2px 8px; border-radius: 20px;
    background: rgba(99,102,241,0.1); color: var(--accent-light);
  }
  .type-tag {
    font-size: 11px; padding: 2px 8px; border-radius: 20px; font-weight: 600;
  }
  .type-tag.warning { background: rgba(245,158,11,0.1); color: var(--yellow); }
  .type-tag.error { background: rgba(239,68,68,0.1); color: var(--red); }
  .type-tag.info { background: rgba(99,102,241,0.1); color: var(--accent-light); }
  .type-tag.security { background: rgba(236,72,153,0.1); color: var(--pink); }
  
  .alert-actions { display: flex; gap: 6px; flex-shrink: 0; }
  </style>