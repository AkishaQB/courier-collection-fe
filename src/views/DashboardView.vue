<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useDashboardStore } from '@/stores/dashboard'

const store = useDashboardStore()

onMounted(() => {
  store.fetchSummary()
})

// ─── Summary cards config ────────────────────────────────
const summaryCards = computed(() => {
  const s = store.summary
  if (!s) return []

  return [
    {
      id: 'total',
      label: 'Total Packages',
      value: s.totalPackages,
      icon: '📦',
      color: 'var(--color-accent)',
      bgColor: 'var(--color-accent-soft)',
    },
    {
      id: 'pending',
      label: 'Pending Pickup',
      value: s.pendingCount,
      icon: '⏳',
      color: 'var(--color-warning)',
      bgColor: 'var(--color-warning-soft)',
    },
    {
      id: 'picked-up',
      label: 'Picked Up',
      value: s.pickedUpCount,
      icon: '✅',
      color: 'var(--color-cyan)',
      bgColor: 'var(--color-cyan-soft)',
    },
    {
      id: 'in-transit',
      label: 'In Transit',
      value: s.inTransitCount,
      icon: '🚚',
      color: 'var(--color-info)',
      bgColor: 'var(--color-info-soft)',
    },
    {
      id: 'out-for-delivery',
      label: 'Out for Delivery',
      value: s.outForDeliveryCount,
      icon: '🏃',
      color: 'var(--color-purple)',
      bgColor: 'var(--color-purple-soft)',
    },
    {
      id: 'delivered',
      label: 'Delivered',
      value: s.deliveredCount,
      icon: '🎉',
      color: 'var(--color-success)',
      bgColor: 'var(--color-success-soft)',
    },
    {
      id: 'delayed',
      label: 'Delayed',
      value: s.delayedCount,
      icon: '⚠️',
      color: 'var(--color-danger)',
      bgColor: 'var(--color-danger-soft)',
    },
  ]
})

// ─── Computed section data ───────────────────────────────
const activeCount = computed(() => {
  const s = store.summary
  if (!s) return 0
  return s.pickedUpCount + s.inTransitCount + s.outForDeliveryCount
})

function handleRefresh() {
  store.fetchSummary()
}
</script>

<template>
  <div class="dashboard">
    <!-- Header -->
    <div class="dashboard__header">
      <div>
        <h1 class="dashboard__title">Dashboard</h1>
        <p class="dashboard__subtitle">Courier Collection Overview</p>
      </div>
      <button
        class="dashboard__refresh-btn"
        :disabled="store.loading"
        @click="handleRefresh"
      >
        <span :class="{ spinning: store.loading }">↻</span>
        {{ store.loading ? 'Refreshing...' : 'Refresh' }}
      </button>
    </div>

    <!-- Error State -->
    <div v-if="store.error" class="dashboard__error">
      <span>⚠️</span>
      <p>{{ store.error }}</p>
      <button @click="handleRefresh">Retry</button>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="store.loading && !store.summary" class="dashboard__cards">
      <div
        v-for="i in 7"
        :key="i"
        class="summary-card summary-card--skeleton"
      >
        <div class="skeleton skeleton--icon"></div>
        <div class="skeleton skeleton--text-sm"></div>
        <div class="skeleton skeleton--text-lg"></div>
      </div>
    </div>

    <!-- Summary Cards -->
    <div v-else-if="store.summary" class="dashboard__cards">
      <div
        v-for="card in summaryCards"
        :key="card.id"
        class="summary-card"
        :style="{ '--card-color': card.color, '--card-bg': card.bgColor }"
      >
        <div class="summary-card__icon">{{ card.icon }}</div>
        <p class="summary-card__label">{{ card.label }}</p>
        <p class="summary-card__value">{{ card.value.toLocaleString() }}</p>
      </div>
    </div>

    <!-- Three-Section Overview -->
    <div v-if="store.summary" class="dashboard__sections">
      <!-- Pending Pickup -->
      <div class="section-card section-card--warning">
        <div class="section-card__header">
          <div class="section-card__icon-wrap section-card__icon-wrap--warning">⏳</div>
          <div>
            <h3 class="section-card__title">Pending Pickup</h3>
            <p class="section-card__desc">Packages awaiting courier pickup</p>
          </div>
          <span class="section-card__count section-card__count--warning">
            {{ store.summary.pendingCount }}
          </span>
        </div>
        <div class="section-card__bar">
          <div
            class="section-card__bar-fill section-card__bar-fill--warning"
            :style="{ width: store.summary.totalPackages ? `${(store.summary.pendingCount / store.summary.totalPackages) * 100}%` : '0%' }"
          ></div>
        </div>
        <p class="section-card__footer">
          {{ store.summary.totalPackages ? Math.round((store.summary.pendingCount / store.summary.totalPackages) * 100) : 0 }}% of total packages
        </p>
      </div>

      <!-- Active Deliveries -->
      <div class="section-card section-card--info">
        <div class="section-card__header">
          <div class="section-card__icon-wrap section-card__icon-wrap--info">🚚</div>
          <div>
            <h3 class="section-card__title">Active Deliveries</h3>
            <p class="section-card__desc">Picked up, in transit, or out for delivery</p>
          </div>
          <span class="section-card__count section-card__count--info">
            {{ activeCount }}
          </span>
        </div>
        <div class="section-card__breakdown">
          <div class="breakdown-item">
            <span class="breakdown-item__dot breakdown-item__dot--cyan"></span>
            <span class="breakdown-item__label">Picked Up</span>
            <span class="breakdown-item__value">{{ store.summary.pickedUpCount }}</span>
          </div>
          <div class="breakdown-item">
            <span class="breakdown-item__dot breakdown-item__dot--blue"></span>
            <span class="breakdown-item__label">In Transit</span>
            <span class="breakdown-item__value">{{ store.summary.inTransitCount }}</span>
          </div>
          <div class="breakdown-item">
            <span class="breakdown-item__dot breakdown-item__dot--purple"></span>
            <span class="breakdown-item__label">Out for Delivery</span>
            <span class="breakdown-item__value">{{ store.summary.outForDeliveryCount }}</span>
          </div>
        </div>
      </div>

      <!-- Delayed -->
      <div class="section-card section-card--danger">
        <div class="section-card__header">
          <div class="section-card__icon-wrap section-card__icon-wrap--danger">⚠️</div>
          <div>
            <h3 class="section-card__title">Delayed</h3>
            <p class="section-card__desc">Packages with reported delays</p>
          </div>
          <span class="section-card__count section-card__count--danger">
            {{ store.summary.delayedCount }}
          </span>
        </div>
        <div class="section-card__bar">
          <div
            class="section-card__bar-fill section-card__bar-fill--danger"
            :style="{ width: store.summary.totalPackages ? `${(store.summary.delayedCount / store.summary.totalPackages) * 100}%` : '0%' }"
          ></div>
        </div>
        <p class="section-card__footer">
          {{ store.summary.totalPackages ? Math.round((store.summary.delayedCount / store.summary.totalPackages) * 100) : 0 }}% of total packages
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ─── Dashboard Layout ──────────────────────────────────── */
.dashboard {
  display: flex;
  flex-direction: column;
  gap: var(--space-xl);
}

.dashboard__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-md);
}

.dashboard__title {
  font-size: 1.75rem;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.dashboard__subtitle {
  color: var(--color-text-secondary);
  margin-top: 2px;
  font-size: 0.875rem;
}

.dashboard__refresh-btn {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-bg-card);
  color: var(--color-text-secondary);
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.dashboard__refresh-btn:hover:not(:disabled) {
  border-color: var(--color-border-hover);
  color: var(--color-text-primary);
  background: var(--color-bg-card-hover);
}

.dashboard__refresh-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.spinning {
  display: inline-block;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ─── Error State ───────────────────────────────────────── */
.dashboard__error {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  background: var(--color-danger-soft);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: var(--radius-md);
  color: var(--color-danger);
  font-size: 0.875rem;
}

.dashboard__error button {
  margin-left: auto;
  padding: var(--space-xs) var(--space-md);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-danger);
  cursor: pointer;
  font-weight: 500;
  transition: background var(--transition-fast);
}

.dashboard__error button:hover {
  background: rgba(239, 68, 68, 0.15);
}

/* ─── Summary Cards Grid ────────────────────────────────── */
.dashboard__cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: var(--space-md);
}

.summary-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  padding: var(--space-lg);
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  transition: all var(--transition-base);
  cursor: default;
}

.summary-card:hover {
  border-color: var(--color-border-hover);
  background: var(--color-bg-card-hover);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.summary-card__icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  background: var(--card-bg);
  font-size: 1.25rem;
}

.summary-card__label {
  color: var(--color-text-secondary);
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-top: var(--space-xs);
}

.summary-card__value {
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--card-color);
  letter-spacing: -0.03em;
  line-height: 1;
}

/* ─── Skeleton Loading ──────────────────────────────────── */
.summary-card--skeleton {
  pointer-events: none;
}

.skeleton {
  border-radius: var(--radius-sm);
  background: linear-gradient(
    90deg,
    var(--color-bg-elevated) 0%,
    var(--color-bg-card-hover) 50%,
    var(--color-bg-elevated) 100%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
}

.skeleton--icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
}

.skeleton--text-sm {
  width: 80%;
  height: 12px;
  margin-top: var(--space-sm);
}

.skeleton--text-lg {
  width: 50%;
  height: 28px;
  margin-top: var(--space-xs);
}

@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* ─── Three-Section Cards ───────────────────────────────── */
.dashboard__sections {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: var(--space-md);
}

.section-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  padding: var(--space-lg);
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  transition: all var(--transition-base);
}

.section-card:hover {
  border-color: var(--color-border-hover);
  box-shadow: var(--shadow-md);
}

.section-card__header {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.section-card__icon-wrap {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  font-size: 1.25rem;
  flex-shrink: 0;
}

.section-card__icon-wrap--warning { background: var(--color-warning-soft); }
.section-card__icon-wrap--info    { background: var(--color-info-soft); }
.section-card__icon-wrap--danger  { background: var(--color-danger-soft); }

.section-card__title {
  font-size: 0.9375rem;
  font-weight: 700;
}

.section-card__desc {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  margin-top: 2px;
}

.section-card__count {
  margin-left: auto;
  font-size: 1.75rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1;
}

.section-card__count--warning { color: var(--color-warning); }
.section-card__count--info    { color: var(--color-info); }
.section-card__count--danger  { color: var(--color-danger); }

/* Progress bar */
.section-card__bar {
  width: 100%;
  height: 6px;
  background: var(--color-bg-elevated);
  border-radius: 3px;
  overflow: hidden;
}

.section-card__bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  min-width: 0;
}

.section-card__bar-fill--warning { background: var(--color-warning); }
.section-card__bar-fill--danger  { background: var(--color-danger); }

.section-card__footer {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

/* Breakdown list (Active Deliveries) */
.section-card__breakdown {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.breakdown-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  background: var(--color-bg-elevated);
  border-radius: var(--radius-sm);
  font-size: 0.8125rem;
}

.breakdown-item__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.breakdown-item__dot--cyan   { background: var(--color-cyan); }
.breakdown-item__dot--blue   { background: var(--color-info); }
.breakdown-item__dot--purple { background: var(--color-purple); }

.breakdown-item__label {
  color: var(--color-text-secondary);
  flex: 1;
}

.breakdown-item__value {
  font-weight: 700;
  color: var(--color-text-primary);
}
</style>
