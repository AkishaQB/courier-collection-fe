<script setup lang="ts">
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const hideNav = computed(() => route.meta.hideNav === true)

onMounted(async () => {
  // Validate stored token on app startup
  if (auth.token && !auth.user) {
    await auth.checkAuth()
  }
})

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <nav v-if="!hideNav" class="app-nav">
    <div class="app-nav__brand">
      <span class="app-nav__brand-icon">📦</span>
      <span>CourierTrack</span>
    </div>
    <div class="app-nav__links">
      <RouterLink to="/" class="app-nav__link">
        📊 Dashboard
      </RouterLink>
      <RouterLink to="/packages/new" class="app-nav__link">
        ➕ New Package
      </RouterLink>
      <RouterLink to="/packages" class="app-nav__link">
        📋 Packages
      </RouterLink>
      <RouterLink to="/track" class="app-nav__link">
        🔍 Track
      </RouterLink>
    </div>
    <div class="app-nav__user" v-if="auth.user">
      <span class="app-nav__user-name">{{ auth.user.name }}</span>
      <button class="app-nav__logout" @click="handleLogout" id="logout-btn">
        Logout
      </button>
    </div>
  </nav>

  <main :class="hideNav ? '' : 'app-main'">
    <RouterView />
  </main>
</template>
