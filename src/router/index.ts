import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from '../views/DashboardView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { hideNav: true },
    },
    {
      path: '/',
      name: 'home',
      component: DashboardView,
      meta: { requiresAuth: true },
    },
    {
      path: '/packages/new',
      name: 'new-package',
      component: () => import('../views/NewPackageView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/packages',
      name: 'packages',
      component: () => import('../views/PackageListView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/track',
      name: 'tracking',
      component: () => import('../views/PublicTrackingView.vue'),
      meta: { hideNav: true },
    },
  ],
})

// ─── Navigation Guard ────────────────────────────────────
router.beforeEach((to) => {
  const token = localStorage.getItem('couriertrack_token')

  // Protected route without token → redirect to login
  if (to.meta.requiresAuth && !token) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  // Already logged in visiting login → redirect to home
  if (to.name === 'login' && token) {
    return { name: 'home' }
  }
})

export default router
