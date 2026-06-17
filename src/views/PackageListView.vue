<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import api from '@/services/api'
import StatusBadge from '@/components/StatusBadge.vue'
import type { Package, PaginatedResponse } from '@/types'

// ─── State ───────────────────────────────────────────────
const packages = ref<Package[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const total = ref(0)
const page = ref(1)
const limit = ref(10)
const totalPages = ref(0)
const statusFilter = ref('')
const expandedId = ref<string | null>(null)

const statusOptions = [
  { value: '', label: 'All Statuses' },
  { value: 'to_be_picked_up', label: 'Pending Pickup' },
  { value: 'picked_up', label: 'Picked Up' },
  { value: 'in_transit', label: 'In Transit' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'delayed', label: 'Delayed' },
]

// ─── Fetch ───────────────────────────────────────────────
async function fetchPackages() {
  loading.value = true
  error.value = null
  try {
    const params: Record<string, string | number> = {
      page: page.value,
      limit: limit.value,
    }
    console.log("statusFilter.value", typeof page.value)
    if (statusFilter.value) params.status = statusFilter.value

    const { data } = await api.get<PaginatedResponse<Package>>('/api/packages', { params })
    packages.value = data.data
    total.value = data.total
    totalPages.value = data.totalPages
  } catch (err: any) {
    error.value = err.response?.data?.error || 'Failed to load packages'
  } finally {
    loading.value = false
  }
}

// ─── Pagination ──────────────────────────────────────────
const pageNumbers = computed(() => {
  const pages: number[] = []
  const maxVisible = 5
  let start = Math.max(1, page.value - Math.floor(maxVisible / 2))
  let end = Math.min(totalPages.value, start + maxVisible - 1)
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})

function goToPage(p: number) {
  if (p >= 1 && p <= totalPages.value) {
    page.value = p
  }
}

// ─── Helpers ─────────────────────────────────────────────
function toggleExpand(id: string) {
  expandedId.value = expandedId.value === id ? null : id
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function formatCurrency(amount: number) {
  return `₹ ${amount.toFixed(2)}`
}

// ─── Watchers ────────────────────────────────────────────
watch([page], () => fetchPackages())
watch([statusFilter], () => {
  page.value = 1
  fetchPackages()
})

onMounted(() => fetchPackages())
</script>

<template>
  <div class="pkg-list">
    <!-- Header -->
    <div class="pkg-list__header">
      <div>
        <h1 class="pkg-list__title">Packages</h1>
        <p class="pkg-list__subtitle">
          {{ total }} total package{{ total !== 1 ? 's' : '' }}
        </p>
      </div>
      <div class="pkg-list__controls">
        <!-- Status Filter -->
        <select
          v-model="statusFilter"
          class="pkg-list__filter"
          id="status-filter"
        >
          <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
        <!-- Refresh -->
        <button
          class="pkg-list__refresh-btn"
          :disabled="loading"
          @click="fetchPackages"
          id="refresh-btn"
        >
          <span :class="{ spinning: loading }">↻</span>
          Refresh
        </button>
      </div>
    </div>

    <!-- Error -->
    <div v-if="error" class="pkg-list__error">
      <span>⚠️</span>
      <p>{{ error }}</p>
      <button @click="fetchPackages">Retry</button>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading && packages.length === 0" class="pkg-table-wrap">
      <table class="pkg-table">
        <thead>
          <tr>
            <th>Tracking ID</th><th>Sender</th><th>Receiver</th>
            <th>Region</th><th>Status</th><th>Date</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="i in 5" :key="i" class="pkg-table__skeleton-row">
            <td v-for="j in 6" :key="j"><div class="skeleton skeleton--text"></div></td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Empty State -->
    <div v-else-if="!loading && packages.length === 0" class="pkg-list__empty">
      <span class="pkg-list__empty-icon">📭</span>
      <p class="pkg-list__empty-title">No packages found</p>
      <p class="pkg-list__empty-text">
        {{ statusFilter ? 'Try a different status filter' : 'Create a new package to get started' }}
      </p>
    </div>

    <!-- Table -->
    <div v-else class="pkg-table-wrap">
      <table class="pkg-table" id="packages-table">
        <thead>
          <tr>
            <th>Tracking ID</th>
            <th>Sender</th>
            <th>Receiver</th>
            <th>Region</th>
            <th>Weight</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="pkg in packages" :key="pkg.id">
            <!-- Main Row -->
            <tr
              class="pkg-table__row"
              :class="{ 'pkg-table__row--expanded': expandedId === pkg.id }"
              @click="toggleExpand(pkg.id)"
            >
              <td>
                <code class="tracking-code">{{ pkg.trackingId.slice(0, 8) }}…</code>
              </td>
              <td>{{ pkg.senderName }}</td>
              <td>{{ pkg.receiverName }}</td>
              <td>
                <span class="region-tag">{{ pkg.region.regionCode }}</span>
              </td>
              <td>{{ pkg.weightKg }} kg</td>
              <td><StatusBadge :status="pkg.currentStatus" /></td>
              <td class="text-secondary">{{ formatDate(pkg.createdAt) }}</td>
            </tr>

            <!-- Expanded Detail Row -->
            <tr v-if="expandedId === pkg.id" class="pkg-table__detail-row">
              <td colspan="7">
                <div class="detail-panel">
                  <div class="detail-panel__grid">
                    <div class="detail-item">
                      <span class="detail-item__label">Full Tracking ID</span>
                      <code class="detail-item__value detail-item__value--mono">{{ pkg.trackingId }}</code>
                    </div>
                    <div class="detail-item">
                      <span class="detail-item__label">Sender Address</span>
                      <span class="detail-item__value">{{ pkg.senderAddress }}</span>
                    </div>
                    <div class="detail-item">
                      <span class="detail-item__label">Receiver Address</span>
                      <span class="detail-item__value">{{ pkg.receiverAddress }}</span>
                    </div>
                    <div class="detail-item">
                      <span class="detail-item__label">Region</span>
                      <span class="detail-item__value">{{ pkg.region.regionName }}</span>
                    </div>
                    <div class="detail-item" v-if="pkg.currentLocation">
                      <span class="detail-item__label">Current Location</span>
                      <span class="detail-item__value">{{ pkg.currentLocation }}</span>
                    </div>
                    <div class="detail-item" v-if="pkg.delayReason">
                      <span class="detail-item__label">Delay Reason</span>
                      <span class="detail-item__value text-danger">{{ pkg.delayReason }}</span>
                    </div>
                    <div class="detail-item" v-if="pkg.sale">
                      <span class="detail-item__label">Bill Number</span>
                      <code class="detail-item__value detail-item__value--mono">{{ pkg.sale.billNumber }}</code>
                    </div>
                    <div class="detail-item" v-if="pkg.sale">
                      <span class="detail-item__label">Amount</span>
                      <span class="detail-item__value text-success">{{ formatCurrency(pkg.sale.amount) }}</span>
                    </div>
                    <div class="detail-item" v-if="pkg.sale">
                      <span class="detail-item__label">Payment</span>
                      <span class="detail-item__value" style="text-transform: capitalize">{{ pkg.sale.paymentMethod }}</span>
                    </div>
                    <div class="detail-item">
                      <span class="detail-item__label">Last Updated</span>
                      <span class="detail-item__value">{{ formatDate(pkg.updatedAt) }}</span>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="pagination" id="pagination">
      <button
        class="pagination__btn"
        :disabled="page <= 1"
        @click="goToPage(page - 1)"
      >
        ← Prev
      </button>
      <button
        v-for="p in pageNumbers"
        :key="p"
        class="pagination__btn"
        :class="{ 'pagination__btn--active': p === page }"
        @click="goToPage(p)"
      >
        {{ p }}
      </button>
      <button
        class="pagination__btn"
        :disabled="page >= totalPages"
        @click="goToPage(page + 1)"
      >
        Next →
      </button>
    </div>
  </div>
</template>

<style scoped>
/* ─── Page Layout ──────────────────────────────────────── */
.pkg-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.pkg-list__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-md);
}

.pkg-list__title {
  font-size: 1.75rem;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.pkg-list__subtitle {
  color: var(--color-text-secondary);
  margin-top: 2px;
  font-size: 0.875rem;
}

.pkg-list__controls {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.pkg-list__filter {
  padding: var(--space-sm) var(--space-md);
  padding-right: 32px;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-primary);
  font-family: inherit;
  font-size: 0.8125rem;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%238b8fa3' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  cursor: pointer;
  transition: border-color var(--transition-fast);
  outline: none;
}

.pkg-list__filter:hover,
.pkg-list__filter:focus {
  border-color: var(--color-border-hover);
}

.pkg-list__refresh-btn {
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

.pkg-list__refresh-btn:hover:not(:disabled) {
  border-color: var(--color-border-hover);
  color: var(--color-text-primary);
}

.pkg-list__refresh-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.spinning {
  display: inline-block;
  animation: spin 0.8s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* ─── Error ────────────────────────────────────────────── */
.pkg-list__error {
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

.pkg-list__error button {
  margin-left: auto;
  padding: var(--space-xs) var(--space-md);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-danger);
  cursor: pointer;
  font-weight: 500;
}

/* ─── Empty State ──────────────────────────────────────── */
.pkg-list__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-2xl);
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  text-align: center;
}

.pkg-list__empty-icon { font-size: 2.5rem; }
.pkg-list__empty-title { font-size: 1.125rem; font-weight: 700; }
.pkg-list__empty-text { font-size: 0.875rem; color: var(--color-text-secondary); }

/* ─── Table ────────────────────────────────────────────── */
.pkg-table-wrap {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.pkg-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8125rem;
}

.pkg-table thead {
  background: var(--color-bg-elevated);
}

.pkg-table th {
  padding: var(--space-sm) var(--space-md);
  text-align: left;
  font-weight: 600;
  font-size: 0.6875rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-text-muted);
  border-bottom: 1px solid var(--color-border);
  white-space: nowrap;
}

.pkg-table td {
  padding: var(--space-sm) var(--space-md);
  border-bottom: 1px solid var(--color-border);
  vertical-align: middle;
}

.pkg-table__row {
  cursor: pointer;
  transition: background var(--transition-fast);
}

.pkg-table__row:hover {
  background: var(--color-bg-card-hover);
}

.pkg-table__row--expanded {
  background: var(--color-bg-card-hover);
}

.pkg-table tbody tr:last-child td {
  border-bottom: none;
}

/* Tracking code */
.tracking-code {
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 0.75rem;
  color: var(--color-accent);
  background: var(--color-accent-soft);
  padding: 2px 8px;
  border-radius: 4px;
}

/* Region tag */
.region-tag {
  font-size: 0.6875rem;
  font-weight: 700;
  padding: 2px 8px;
  background: var(--color-bg-elevated);
  border-radius: 4px;
  color: var(--color-text-secondary);
  letter-spacing: 0.04em;
}

/* ─── Detail Panel ─────────────────────────────────────── */
.pkg-table__detail-row td {
  padding: 0;
  border-bottom: 1px solid var(--color-border);
}

.detail-panel {
  padding: var(--space-md) var(--space-lg);
  background: var(--color-bg-elevated);
  border-top: 1px solid var(--color-border);
  animation: slide-down 0.2s ease;
}

@keyframes slide-down {
  from { opacity: 0; transform: translateY(-4px); }
  to   { opacity: 1; transform: translateY(0); }
}

.detail-panel__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--space-md);
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.detail-item__label {
  font-size: 0.6875rem;
  font-weight: 600;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.detail-item__value {
  font-size: 0.8125rem;
  color: var(--color-text-primary);
  word-break: break-all;
}

.detail-item__value--mono {
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 0.75rem;
}

/* ─── Skeleton ─────────────────────────────────────────── */
.pkg-table__skeleton-row td {
  padding: var(--space-md);
}

.skeleton--text {
  height: 14px;
  width: 80%;
  border-radius: 4px;
  background: linear-gradient(
    90deg,
    var(--color-bg-elevated) 0%,
    var(--color-bg-card-hover) 50%,
    var(--color-bg-elevated) 100%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
}

@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* ─── Pagination ───────────────────────────────────────── */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-xs);
}

.pagination__btn {
  padding: var(--space-xs) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-bg-card);
  color: var(--color-text-secondary);
  font-family: inherit;
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
  min-width: 36px;
  text-align: center;
}

.pagination__btn:hover:not(:disabled):not(.pagination__btn--active) {
  border-color: var(--color-border-hover);
  color: var(--color-text-primary);
  background: var(--color-bg-card-hover);
}

.pagination__btn--active {
  background: var(--color-accent);
  border-color: var(--color-accent);
  color: white;
}

.pagination__btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
