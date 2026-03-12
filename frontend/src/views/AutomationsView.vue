<template>
    <div>
      <div class="page-header">
        <div>
          <h1 class="page-title">自動化規則</h1>
          <p class="page-subtitle">設定條件觸發自動控制</p>
        </div>
        <button class="btn btn-primary" @click="openModal()">+ 新增規則</button>
      </div>
  
      <div class="automation-list">
        <div v-for="auto in automations" :key="auto.id" class="automation-card">
          <div class="auto-left">
            <div class="auto-toggle">
              <div class="toggle" :class="{ on: auto.is_active }" @click="toggleActive(auto)" />
            </div>
            <div class="auto-icon">{{ triggerIcon(auto.trigger_type) }}</div>
            <div class="auto-info">
              <div class="auto-name">{{ auto.name }}</div>
              <div class="text-sm text-muted">{{ auto.description || '無說明' }}</div>
              <div class="auto-meta">
                <span class="meta-chip">{{ triggerLabel(auto.trigger_type) }}</span>
                <span class="meta-chip" v-if="auto.trigger_config.time">⏰ {{ auto.trigger_config.time }}</span>
                <span class="meta-chip">{{ auto.actions.length }} 個動作</span>
                <span class="meta-chip" v-if="auto.trigger_count > 0">已觸發 {{ auto.trigger_count }} 次</span>
              </div>
            </div>
          </div>
          <div class="auto-actions">
            <button class="btn btn-ghost btn-sm" @click="openModal(auto)">編輯</button>
            <button class="btn btn-danger btn-sm" @click="handleDelete(auto)">刪除</button>
          </div>
        </div>
        <div v-if="!automations.length" class="empty-state"><div class="icon">⚙️</div><p>尚未建立任何自動化規則</p></div>
      </div>
  
      <Transition name="fade">
        <div class="modal-overlay" v-if="showModal" @click.self="showModal = false">
          <div class="modal">
            <h2 class="modal-title">{{ editingAuto ? '編輯規則' : '新增自動化規則' }}</h2>
            <div class="form-group">
              <label class="form-label">規則名稱 *</label>
              <input v-model="form.name" placeholder="例：早安模式" />
            </div>
            <div class="form-group">
              <label class="form-label">說明</label>
              <input v-model="form.description" placeholder="選填說明文字" />
            </div>
            <div class="form-group">
              <label class="form-label">觸發類型 *</label>
              <select v-model="form.trigger_type">
                <option value="time">⏰ 時間排程</option>
                <option value="sensor">📡 感應器觸發</option>
                <option value="device">💡 設備狀態</option>
                <option value="manual">👆 手動觸發</option>
              </select>
            </div>
            <div class="form-group" v-if="form.trigger_type === 'time'">
              <label class="form-label">觸發時間</label>
              <input v-model="form.triggerTime" type="time" />
            </div>
            <div class="form-actions">
              <button class="btn btn-ghost" @click="showModal = false">取消</button>
              <button class="btn btn-primary" @click="handleSave" :disabled="saving">
                {{ saving ? '儲存中...' : '儲存' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </template>
  
  <script setup lang="ts">
  import { ref, onMounted, reactive } from 'vue'
  import { automationsApi } from '@/api'
  import type { Automation, TriggerType } from '@/types'
  
  const automations = ref<Automation[]>([])
  const showModal = ref(false)
  const saving = ref(false)
  const editingAuto = ref<Automation | null>(null)
  const form = reactive({
    name: '', description: '',
    trigger_type: 'time' as TriggerType,
    triggerTime: '07:00',
  })
  
  const triggerIcon = (type: TriggerType) =>
    ({ time: '⏰', sensor: '📡', device: '💡', manual: '👆' }[type])
  
  const triggerLabel = (type: TriggerType) =>
    ({ time: '時間排程', sensor: '感應器', device: '設備狀態', manual: '手動' }[type])
  
  const openModal = (auto?: Automation) => {
    editingAuto.value = auto || null
    if (auto) {
      form.name = auto.name
      form.description = auto.description || ''
      form.trigger_type = auto.trigger_type
      form.triggerTime = (auto.trigger_config.time as string) || '07:00'
    } else {
      form.name = ''; form.description = '';
      form.trigger_type = 'time'; form.triggerTime = '07:00'
    }
    showModal.value = true
  }
  
  const handleSave = async () => {
    if (!form.name) return
    saving.value = true
    try {
      const payload = {
        name: form.name,
        description: form.description,
        trigger_type: form.trigger_type,
        trigger_config: form.trigger_type === 'time' ? { time: form.triggerTime, days: ['mon','tue','wed','thu','fri'] } : {},
        conditions: [],
        actions: [],
      }
      if (editingAuto.value) {
        await automationsApi.update(editingAuto.value.id, payload)
      } else {
        await automationsApi.create(payload)
      }
      await loadAutomations()
      showModal.value = false
    } finally { saving.value = false }
  }
  
  const toggleActive = async (auto: Automation) => {
    await automationsApi.update(auto.id, { is_active: !auto.is_active })
    auto.is_active = !auto.is_active
  }
  
  const handleDelete = async (auto: Automation) => {
    if (!confirm(`確定要刪除「${auto.name}」？`)) return
    await automationsApi.delete(auto.id)
    await loadAutomations()
  }
  
  const loadAutomations = async () => {
    const res = await automationsApi.list()
    automations.value = res.data.data || []
  }
  onMounted(loadAutomations)
  </script>
  
  <style scoped>
  .automation-list { display: flex; flex-direction: column; gap: 12px; }
  .automation-card {
    display: flex; align-items: center; justify-content: space-between;
    background: var(--bg-card); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 16px 20px;
    transition: border-color 0.2s; gap: 16px;
  }
  .automation-card:hover { border-color: var(--border-hover); }
  .auto-left { display: flex; align-items: center; gap: 14px; flex: 1; min-width: 0; }
  .auto-icon { font-size: 24px; flex-shrink: 0; }
  .auto-name { font-weight: 600; font-size: 15px; }
  .auto-meta { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 6px; }
  .meta-chip {
    font-size: 11px; padding: 2px 8px; border-radius: 20px;
    background: rgba(99,102,241,0.1); color: var(--accent-light); border: 1px solid rgba(99,102,241,0.2);
  }
  .auto-actions { display: flex; gap: 8px; flex-shrink: 0; }
  </style>