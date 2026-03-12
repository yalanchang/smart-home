<template>
    <div>
      <div class="page-header">
        <div>
          <h1 class="page-title">場景設定</h1>
          <p class="page-subtitle">一鍵執行多設備操作組合</p>
        </div>
        <button class="btn btn-primary" @click="openModal()">+ 新增場景</button>
      </div>
  
      <div class="grid-cards">
        <div v-for="scene in scenes" :key="scene.id" class="scene-card">
          <div class="scene-header">
            <div class="scene-icon" :style="{ background: scene.color + '22', borderColor: scene.color + '44' }">
              {{ sceneEmoji(scene.icon) }}
            </div>
            <div class="scene-info">
              <div class="scene-name">{{ scene.name }}</div>
              <div class="text-sm text-muted">{{ scene.actions.length }} 個動作</div>
            </div>
            <div class="scene-menu">
              <button class="btn btn-icon btn-ghost" @click="openModal(scene)">✏️</button>
              <button class="btn btn-icon btn-danger" @click="handleDelete(scene)">🗑️</button>
            </div>
          </div>
          <button
            class="btn btn-activate w-full"
            :style="{ background: scene.color }"
            @click="activateScene(scene)"
            :disabled="activating === scene.id"
          >
            {{ activating === scene.id ? '執行中...' : '▶ 啟動場景' }}
          </button>
        </div>
        <div v-if="!scenes.length" class="empty-state"><div class="icon">🎬</div><p>尚未建立任何場景</p></div>
      </div>
  
      <Transition name="fade">
        <div class="modal-overlay" v-if="showModal" @click.self="showModal = false">
          <div class="modal">
            <h2 class="modal-title">{{ editingScene ? '編輯場景' : '新增場景' }}</h2>
            <div class="form-group">
              <label class="form-label">場景名稱 *</label>
              <input v-model="form.name" placeholder="例：電影模式" />
            </div>
            <div class="form-group">
              <label class="form-label">顏色</label>
              <div class="color-row">
                <div
                  v-for="c in colors"
                  :key="c"
                  class="color-chip"
                  :class="{ selected: form.color === c }"
                  :style="{ background: c }"
                  @click="form.color = c"
                />
              </div>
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
  
      <!-- Toast -->
      <Transition name="fade">
        <div class="toast" v-if="toast">{{ toast }}</div>
      </Transition>
    </div>
  </template>
  
  <script setup lang="ts">
  import { ref, onMounted, reactive } from 'vue'
  import { scenesApi } from '@/api'
  import type { Scene } from '@/types'
  
  const scenes = ref<Scene[]>([])
  const showModal = ref(false)
  const saving = ref(false)
  const activating = ref<number | null>(null)
  const toast = ref('')
  const editingScene = ref<Scene | null>(null)
  const colors = ['#6366f1','#10b981','#f59e0b','#ec4899','#06b6d4','#ef4444','#8b5cf6','#f97316']
  const form = reactive({ name: '', icon: 'zap', color: '#6366f1' })
  
  const sceneEmoji = (icon: string) => {
    const m: Record<string, string> = {
      home: '🏠', 'log-out': '🚪', moon: '🌙', film: '🎬', zap: '⚡',
      sun: '☀️', star: '⭐', music: '🎵'
    }
    return m[icon] || '⚡'
  }
  
  const showToast = (msg: string) => {
    toast.value = msg
    setTimeout(() => toast.value = '', 2500)
  }
  
  const openModal = (scene?: Scene) => {
    editingScene.value = scene || null
    if (scene) { form.name = scene.name; form.color = scene.color }
    else { form.name = ''; form.color = '#6366f1' }
    showModal.value = true
  }
  
  const handleSave = async () => {
    if (!form.name) return
    saving.value = true
    try {
      if (editingScene.value) {
        await scenesApi.update(editingScene.value.id, form)
      } else {
        await scenesApi.create({ ...form, actions: [] })
      }
      await loadScenes()
      showModal.value = false
    } finally { saving.value = false }
  }
  
  const activateScene = async (scene: Scene) => {
    activating.value = scene.id
    try {
      const res = await scenesApi.activate(scene.id)
      showToast(res.data.message || '場景已啟動')
    } finally { activating.value = null }
  }
  
  const handleDelete = async (scene: Scene) => {
    if (!confirm(`確定要刪除「${scene.name}」？`)) return
    await scenesApi.delete(scene.id)
    await loadScenes()
  }
  
  const loadScenes = async () => {
    const res = await scenesApi.list()
    scenes.value = res.data.data || []
  }
  onMounted(loadScenes)
  </script>
  
  <style scoped>
  .scene-card {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    transition: all 0.2s;
  }
  .scene-card:hover { border-color: var(--border-hover); }
  .scene-header { display: flex; align-items: center; gap: 12px; }
  .scene-icon {
    width: 46px; height: 46px; border-radius: 12px;
    border: 1px solid; display: flex; align-items: center;
    justify-content: center; font-size: 22px; flex-shrink: 0;
  }
  .scene-info { flex: 1; }
  .scene-name { font-weight: 600; font-size: 15px; }
  .scene-menu { display: flex; gap: 6px; }
  
  .btn-activate {
    border: none; color: white; font-weight: 600;
    padding: 10px; border-radius: 8px; cursor: pointer;
    transition: filter 0.2s; font-size: 14px;
  }
  .btn-activate:hover:not(:disabled) { filter: brightness(1.1); }
  .btn-activate:disabled { opacity: 0.6; cursor: not-allowed; }
  
  .color-row { display: flex; gap: 8px; flex-wrap: wrap; }
  .color-chip {
    width: 28px; height: 28px; border-radius: 50%;
    cursor: pointer; border: 2px solid transparent;
    transition: transform 0.1s;
  }
  .color-chip:hover { transform: scale(1.15); }
  .color-chip.selected { border-color: white; transform: scale(1.15); }
  
  .toast {
    position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
    background: var(--bg-card); border: 1px solid var(--green);
    color: var(--green); padding: 10px 24px; border-radius: 30px;
    font-size: 14px; box-shadow: var(--shadow); z-index: 300;
  }
  </style>