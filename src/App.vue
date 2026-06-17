<script setup lang="ts">
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()
const hideNav = computed(() => route.meta.hideNav === true)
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
      <RouterLink to="/track" class="app-nav__link">
        🔍 Track
      </RouterLink>
    </div>
  </nav>

  <main :class="hideNav ? '' : 'app-main'">
    <RouterView />
  </main>
</template>
