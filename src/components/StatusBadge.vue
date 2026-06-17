<script setup lang="ts">
import { computed } from 'vue'
import { STATUS_CONFIG } from '@/types'

const props = defineProps<{
  status: string
}>()

const config = computed(() => {
  return STATUS_CONFIG[props.status] || { label: props.status, variant: 'info' }
})
</script>

<template>
  <span class="status-badge" :class="`status-badge--${config.variant}`">
    <span class="status-badge__dot"></span>
    {{ config.label }}
  </span>
</template>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.status-badge__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-badge--pending {
  color: var(--color-warning);
  background: var(--color-warning-soft);
}
.status-badge--pending .status-badge__dot {
  background: var(--color-warning);
}

.status-badge--active {
  color: var(--color-cyan);
  background: var(--color-cyan-soft);
}
.status-badge--active .status-badge__dot {
  background: var(--color-cyan);
}

.status-badge--success {
  color: var(--color-success);
  background: var(--color-success-soft);
}
.status-badge--success .status-badge__dot {
  background: var(--color-success);
}

.status-badge--danger {
  color: var(--color-danger);
  background: var(--color-danger-soft);
}
.status-badge--danger .status-badge__dot {
  background: var(--color-danger);
}

.status-badge--info {
  color: var(--color-info);
  background: var(--color-info-soft);
}
.status-badge--info .status-badge__dot {
  background: var(--color-info);
}
</style>
