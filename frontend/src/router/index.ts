import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('@/views/DashboardView.vue'),
      meta: { title: '儀表板' },
    },
    {
      path: '/devices',
      component: () => import('@/views/DevicesView.vue'),
      meta: { title: '設備管理' },
    },
    {
      path: '/rooms',
      component: () => import('@/views/RoomsView.vue'),
      meta: { title: '房間管理' },
    },
    {
      path: '/scenes',
      component: () => import('@/views/ScenesView.vue'),
      meta: { title: '場景設定' },
    },
    {
      path: '/automations',
      component: () => import('@/views/AutomationsView.vue'),
      meta: { title: '自動化' },
    },
    {
      path: '/alerts',
      component: () => import('@/views/AlertsView.vue'),
      meta: { title: '通知記錄' },
    },
  ],
})

router.beforeEach(to => {
  document.title = `${to.meta.title as string} | 智慧家電`
})

export default router