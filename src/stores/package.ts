import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'
import type { Region, CreatePackageInput, CreatePackageResult } from '@/types'

export const usePackageStore = defineStore('package', () => {
  // ─── Regions ─────────────────────────────────────────────
  const regions = ref<Region[]>([])
  const regionsLoading = ref(false)
  const regionsError = ref<string | null>(null)

  async function fetchRegions() {
    regionsLoading.value = true
    regionsError.value = null
    try {
      const { data } = await api.get<Region[]>('/api/regions')
      regions.value = data
    } catch (err: any) {
      regionsError.value = err.response?.data?.error || 'Failed to load regions'
      console.error('Regions fetch error:', err)
    } finally {
      regionsLoading.value = false
    }
  }

  // ─── Package Creation ────────────────────────────────────
  const creating = ref(false)
  const createError = ref<string | null>(null)

  async function createPackage(input: CreatePackageInput): Promise<CreatePackageResult | null> {
    creating.value = true
    createError.value = null
    try {
      const { data } = await api.post<CreatePackageResult>('/api/packages/create', input)
      return data
    } catch (err: any) {
      createError.value =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Failed to create package'
      console.error('Package creation error:', err)
      return null
    } finally {
      creating.value = false
    }
  }

  return {
    regions,
    regionsLoading,
    regionsError,
    fetchRegions,
    creating,
    createError,
    createPackage,
  }
})
