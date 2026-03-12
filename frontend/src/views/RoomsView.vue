<template>
    <div>
      <div class="page-header">
        <div>
          <h1 class="page-title">房間管理</h1>
          <p class="page-subtitle">管理家中各個區域</p>
        </div>
        <button class="btn btn-primary" @click="openModal()">+ 新增房間</button>
      </div>
  
      <div class="grid-cards">
        <div v-for="room in rooms" :key="room.id" class="room-card">
          <div class="room-top">
            <div class="room-icon">{{ roomEmoji(room.icon) }}</div>
            <div class="room-details">
              <div class="room-name">{{ room.name }}</div>
              <div class="text-sm text-muted">{{ room.floor }}樓 · {{ room.device_count || 0 }} 台設備</div>
            </div>
            <div class="room-actions">
              <button class="btn btn-icon btn-ghost" @click="openModal(room)">✏️</button>
              <button class="btn btn-icon btn-danger" @click="handleDelete(room)">🗑️</button>
            </div>
          </div>
          <div class="room-devices" v-if="room.devices && room.devices.length">
            <div v-for="d in room.devices" :key="d.id" class="device-chip" :class="{ on: d.is_on }">
              {{ d.name }}
            </div>
          </div>
        </div>
        <div v-if="!rooms.length" class="empty-state"><div class="icon">🚪</div><p>尚未建立任何房間</p></div>
      </div>
  
      <Transition name="fade">
        <div class="modal-overlay" v-if="showModal" @click.self="showModal = false">
          <div class="modal">
            <h2 class="modal-title">{{ editingRoom ? '編輯房間' : '新增房間' }}</h2>
            <div class="form-group">
              <label class="form-label">房間名稱 *</label>
              <input v-model="form.name" placeholder="例：客廳" />
            </div>
            <div class="form-group">
              <label class="form-label">圖示</label>
              <div class="icon-grid">
                <div
                  v-for="icon in icons"
                  :key="icon.value"
                  class="icon-btn"
                  :class="{ selected: form.icon === icon.value }"
                  @click="form.icon = icon.value"
                >{{ icon.emoji }}</div>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">樓層</label>
              <input v-model.number="form.floor" type="number" min="1" max="10" />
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
  import { roomsApi } from '@/api'
  import type { Room } from '@/types'
  
  const rooms = ref<Room[]>([])
  const showModal = ref(false)
  const saving = ref(false)
  const editingRoom = ref<Room | null>(null)
  const form = reactive({ name: '', icon: 'home', floor: 1 })
  
  const icons = [
    { value: 'sofa', emoji: '🛋️' }, { value: 'bed', emoji: '🛏️' },
    { value: 'chef-hat', emoji: '🍳' }, { value: 'bath', emoji: '🛁' },
    { value: 'book-open', emoji: '📚' }, { value: 'star', emoji: '⭐' },
    { value: 'home', emoji: '🏠' }, { value: 'car', emoji: '🚗' },
  ]
  
  const roomEmoji = (icon: string) => icons.find(i => i.value === icon)?.emoji || '🏠'
  
  const openModal = async (room?: Room) => {
    editingRoom.value = room || null
    if (room) {
      form.name = room.name; form.icon = room.icon; form.floor = room.floor
      if (!room.devices) {
        const res = await roomsApi.get(room.id)
        const idx = rooms.value.findIndex(r => r.id === room.id)
        if (idx >= 0) rooms.value[idx] = res.data.data!
      }
    } else {
      form.name = ''; form.icon = 'home'; form.floor = 1
    }
    showModal.value = true
  }
  
  const handleSave = async () => {
    if (!form.name) return
    saving.value = true
    try {
      if (editingRoom.value) {
        await roomsApi.update(editingRoom.value.id, form)
      } else {
        await roomsApi.create(form)
      }
      await loadRooms()
      showModal.value = false
    } finally { saving.value = false }
  }
  
  const handleDelete = async (room: Room) => {
    if (!confirm(`確定要刪除「${room.name}」？`)) return
    await roomsApi.delete(room.id)
    await loadRooms()
  }
  
  const loadRooms = async () => {
    const res = await roomsApi.list()
    rooms.value = res.data.data || []
  }
  onMounted(loadRooms)
  </script>
  
  <style scoped>
  .room-card {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 18px;
    transition: all 0.2s;
  }
  .room-card:hover { border-color: var(--border-hover); }
  .room-top { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
  .room-icon { font-size: 28px; width: 44px; text-align: center; }
  .room-details { flex: 1; }
  .room-name { font-weight: 600; font-size: 16px; }
  .room-actions { display: flex; gap: 6px; }
  .room-devices { display: flex; gap: 6px; flex-wrap: wrap; }
  .device-chip {
    font-size: 12px;
    padding: 3px 10px;
    border-radius: 20px;
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    color: var(--text-muted);
  }
  .device-chip.on {
    background: rgba(99,102,241,0.1);
    border-color: rgba(99,102,241,0.3);
    color: var(--accent-light);
  }
  
  .icon-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; }
  .icon-btn {
    aspect-ratio: 1; display: flex; align-items: center; justify-content: center;
    font-size: 20px; border-radius: 8px; cursor: pointer;
    background: var(--bg-secondary); border: 1px solid var(--border);
    transition: all 0.15s;
  }
  .icon-btn:hover { border-color: var(--border-hover); }
  .icon-btn.selected { border-color: var(--accent); background: rgba(99,102,241,0.1); }
  </style>