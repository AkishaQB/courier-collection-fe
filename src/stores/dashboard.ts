import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'
import type { PackageSummary } from '@/types'

export const useDashboardStore = defineStore('dashboard', () => {
  const summary = ref<PackageSummary | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchSummary() {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.get<PackageSummary>('/api/dashboard/summary')
      summary.value = data
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to load dashboard data'
      console.error('Dashboard fetch error:', err)
    } finally {
      loading.value = false
    }
  }

  return { summary, loading, error, fetchSummary }
})
