<template>
  <aside class="sidebar" :class="{ expanded: isExpanded }"
    @mouseenter="isExpanded = true" @mouseleave="isExpanded = false">

    <div class="sidebar-logo">
      <div class="logo-icon">
        <AppIcon name="zap" :size="18" color="white" />
      </div>
      <Transition name="lf">
        <div class="logo-text" v-if="isExpanded">
          <div class="logo-title">SmartHome</div>
          <div class="logo-sub">控制中心</div>
        </div>
      </Transition>
    </div>

    <nav class="sidebar-nav">
      <div v-for="group in navGroups" :key="group.label" class="nav-group">
        <Transition name="lf">
          <div class="nav-group-label" v-if="isExpanded">{{ group.label }}</div>
        </Transition>
        <RouterLink
          v-for="item in group.items" :key="item.path"
          :to="item.path" class="nav-item"
          :class="{ active: route.path === item.path }"
          :title="!isExpanded ? item.label : ''"
        >
          <span class="nav-icon">
            <AppIcon :name="item.icon" :size="19"
              :color="route.path === item.path ? '#818cf8' : '#64748b'" />
          </span>
          <Transition name="lf">
            <div class="nav-item-text" v-if="isExpanded">
              <span class="nav-label">{{ item.label }}</span>
              <span class="nav-desc">{{ item.desc }}</span>
            </div>
          </Transition>
          <div class="active-pip" v-if="route.path === item.path" />
        </RouterLink>
      </div>
    </nav>

    <div class="sidebar-footer">
      <div class="status-row">
        <span class="status-pulse" />
        <Transition name="lf">
          <span class="status-text" v-if="isExpanded">系統正常運行</span>
        </Transition>
      </div>
    </div>

  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AppIcon from '../AppIcon.vue'

const route = useRoute()
const isExpanded = ref(false)

const navGroups = [
  { label: '總覽', items: [
    { path: '/', icon: 'dashboard', label: '儀表板', desc: '總覽與快速操作' },
  ]},
  { label: '管理', items: [
    { path: '/devices', icon: 'devices', label: '設備管理', desc: '所有智慧設備' },
    { path: '/rooms', icon: 'rooms', label: '房間管理', desc: '家中各個區域' },
  ]},
  { label: '自動化', items: [
    { path: '/scenes', icon: 'scenes', label: '場景設定', desc: '一鍵多設備控制' },
    { path: '/automations', icon: 'automation', label: '自動化', desc: '條件觸發規則' },
  ]},
  { label: '系統', items: [
    { path: '/alerts', icon: 'bell', label: '通知記錄', desc: '警報與系統訊息' },
  ]},
]
</script>

<style scoped>
.sidebar {
  width: var(--sidebar-width);
  height: 100vh;
  position: fixed; top: 0; left: 0;
  background: rgba(7, 9, 15, 0.88);
  backdrop-filter: blur(24px) saturate(1.5);
  -webkit-backdrop-filter: blur(24px) saturate(1.5);
  border-right: 1px solid rgba(255,255,255,0.06);
  display: flex; flex-direction: column;
  z-index: 50;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}
.sidebar.expanded {
  width: var(--sidebar-expanded);
  box-shadow: 8px 0 48px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04);
}

.sidebar-logo {
  display: flex; align-items: center; gap: 12px;
  padding: 18px 13px; border-bottom: 1px solid rgba(255,255,255,0.05);
  min-height: 68px; flex-shrink: 0;
}
.logo-icon {
  width: 38px; height: 38px; flex-shrink: 0;
  background: linear-gradient(135deg, #6366f1, #22d3ee);
  border-radius: 11px;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 16px rgba(99,102,241,0.35);
}
.logo-text { overflow: hidden; white-space: nowrap; }
.logo-title { font-size: 14px; font-weight: 700; }
.logo-sub { font-size: 10px; color: var(--text-muted); margin-top: 1px; }

.sidebar-nav {
  flex: 1; padding: 10px 8px;
  display: flex; flex-direction: column; gap: 2px;
  overflow-y: auto; overflow-x: hidden;
}
.nav-group { margin-bottom: 4px; }
.nav-group-label {
  font-size: 9px; font-weight: 700; color: var(--text-muted);
  text-transform: uppercase; letter-spacing: 0.12em;
  padding: 8px 10px 4px; white-space: nowrap;
}
.nav-item {
  position: relative;
  display: flex; align-items: center; gap: 12px;
  padding: 10px 11px; border-radius: 12px;
  color: var(--text-secondary); text-decoration: none;
  transition: all 0.18s; min-height: 44px; overflow: hidden;
}
.nav-item:hover { background: rgba(255,255,255,0.06); color: var(--text-primary); }
.nav-item.active {
  background: rgba(99,102,241,0.13);
  color: var(--accent-light);
  border: 1px solid rgba(99,102,241,0.2);
}
.nav-icon { width: 22px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.nav-item-text { display: flex; flex-direction: column; gap: 1px; overflow: hidden; white-space: nowrap; }
.nav-label { font-size: 13px; font-weight: 600; }
.nav-desc { font-size: 10px; color: var(--text-muted); }
.active-pip {
  position: absolute; left: 0; top: 10px; bottom: 10px;
  width: 3px; border-radius: 0 3px 3px 0;
  background: linear-gradient(180deg, var(--accent), var(--cyan));
}

.sidebar-footer {
  padding: 14px 12px; border-top: 1px solid rgba(255,255,255,0.05); flex-shrink: 0;
}
.status-row { display: flex; align-items: center; gap: 10px; min-height: 20px; }
.status-pulse {
  width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0;
  background: var(--green); box-shadow: 0 0 8px var(--green);
  animation: pulse-glow 2.5s ease-in-out infinite;
}
@keyframes pulse-glow {
  0%,100% { box-shadow: 0 0 6px var(--green); }
  50% { box-shadow: 0 0 14px var(--green); }
}
.status-text { font-size: 11px; color: var(--text-muted); white-space: nowrap; }

.lf-enter-active { transition: opacity 0.15s 0.08s, transform 0.15s 0.08s; }
.lf-leave-active { transition: opacity 0.07s, transform 0.07s; }
.lf-enter-from, .lf-leave-to { opacity: 0; transform: translateX(-8px); }
</style>