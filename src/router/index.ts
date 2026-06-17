import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from '../views/DashboardView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: DashboardView,
    },
    {
      path: '/packages/new',
      name: 'new-package',
      component: () => import('../views/NewPackageView.vue'),
    },
    {
      path: '/track',
      name: 'tracking',
      component: () => import('../views/PublicTrackingView.vue'),
      meta: { hideNav: true },
    },
  ],
})

export default router
