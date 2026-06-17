import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'
import type { TrackingResult } from '@/types'

export const useTrackingStore = defineStore('tracking', () => {
  const result = ref<TrackingResult | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const notFound = ref(false)

  async function trackPackage(trackingId: string, captchaToken: string) {
    loading.value = true
    error.value = null
    notFound.value = false
    result.value = null

    try {
      const { data } = await api.post<TrackingResult>('/api/tracking', {
        trackingId: trackingId.trim(),
        captchaToken,
      })
      result.value = data
    } catch (err: any) {
      if (err.response?.status === 404) {
        notFound.value = true
      } else {
        error.value =
          err.response?.data?.error ||
          err.response?.data?.message ||
          'Failed to track package'
      }
    } finally {
      loading.value = false
    }
  }

  function reset() {
    result.value = null
    error.value = null
    notFound.value = false
  }

  return { result, loading, error, notFound, trackPackage, reset }
})
