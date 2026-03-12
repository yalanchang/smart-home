<template>
  <div class="app-layout">
    <Sidebar />
    <main class="main-content">
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router'
import Sidebar from './components/layout/Sidebar.vue'
</script>

<style>
.app-layout {
  display: flex;
  min-height: 100vh;
}
.main-content {
  flex: 1;
  margin-left: 64px; /* collapsed sidebar width */
  padding: 32px 40px;
  overflow-x: hidden;
  transition: margin-left 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}
@media (max-width: 768px) {
  .main-content { margin-left: 0; padding: 16px; }
}
</style>