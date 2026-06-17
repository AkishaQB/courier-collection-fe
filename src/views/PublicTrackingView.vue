<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTrackingStore } from '@/stores/tracking'
import { STATUS_CONFIG } from '@/types'

const store = useTrackingStore()

// ─── Form state ──────────────────────────────────────────
const trackingId = ref('')
const captchaChecked = ref(false)
const touched = ref(false)

// ─── Validation ──────────────────────────────────────────
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const trackingIdError = computed(() => {
  if (!trackingId.value.trim()) return 'Tracking ID is required'
  if (!UUID_REGEX.test(trackingId.value.trim())) return 'Please enter a valid tracking ID (UUID format)'
  return ''
})

const captchaError = computed(() => {
  if (!captchaChecked.value) return 'Please verify you are not a robot'
  return ''
})

const isValid = computed(() => !trackingIdError.value && !captchaError.value)

// ─── Status helpers ──────────────────────────────────────
function getStatusConfig(status: string) {
  return STATUS_CONFIG[status] || { label: status.replace(/_/g, ' '), variant: 'info' }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ─── Actions ─────────────────────────────────────────────
async function handleSubmit() {
  touched.value = true
  if (!isValid.value) return
  await store.trackPackage(trackingId.value, 'checkbox-verified')
}

function handleReset() {
  trackingId.value = ''
  captchaChecked.value = false
  touched.value = false
  store.reset()
}
</script>

<template>
  <div class="tracking-page">
    <!-- Floating background shapes -->
    <div class="tracking-page__bg">
      <div class="bg-shape bg-shape--1"></div>
      <div class="bg-shape bg-shape--2"></div>
      <div class="bg-shape bg-shape--3"></div>
    </div>

    <div class="tracking-page__content">
      <!-- Brand Header -->
      <div class="tracking-page__brand">
        <span class="tracking-page__brand-icon">📦</span>
        <span class="tracking-page__brand-name">CourierTrack</span>
      </div>

      <!-- Hero Section -->
      <div class="tracking-hero">
        <h1 class="tracking-hero__title">Track Your Package</h1>
        <p class="tracking-hero__subtitle">
          Enter your tracking ID below to check the current status of your shipment
        </p>
      </div>

      <!-- Search Card -->
      <div class="tracking-card" id="tracking-search-card">
        <form @submit.prevent="handleSubmit" class="tracking-form">
          <!-- Tracking ID Input -->
          <div class="form-group" :class="{ 'form-group--error': touched && trackingIdError }">
            <label class="form-group__label" for="trackingId">Tracking ID</label>
            <div class="tracking-input-wrap">
              <span class="tracking-input-wrap__icon">🔍</span>
              <input
                id="trackingId"
                v-model="trackingId"
                type="text"
                class="form-group__input tracking-input"
                placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000"
                autocomplete="off"
                spellcheck="false"
              />
            </div>
            <p v-if="touched && trackingIdError" class="form-group__error">{{ trackingIdError }}</p>
          </div>

          <!-- Simple Captcha Checkbox -->
          <div class="captcha-wrap" :class="{ 'captcha-wrap--error': touched && captchaError }">
            <label class="captcha-checkbox" id="captcha-label">
              <input
                type="checkbox"
                v-model="captchaChecked"
                class="captcha-checkbox__input"
                id="captcha-input"
              />
              <span class="captcha-checkbox__box">
                <span v-if="captchaChecked" class="captcha-checkbox__check">✓</span>
              </span>
              <span class="captcha-checkbox__text">I'm not a robot</span>
            </label>
            <p v-if="touched && captchaError" class="form-group__error">{{ captchaError }}</p>
          </div>

          <!-- Submit -->
          <button
            type="submit"
            class="btn btn--primary btn--full btn--lg"
            :disabled="store.loading"
            id="track-btn"
          >
            <span v-if="store.loading" class="btn__spinner"></span>
            {{ store.loading ? 'Searching...' : 'Track Package' }}
          </button>
        </form>
      </div>

      <!-- Error State -->
      <div v-if="store.error" class="tracking-alert tracking-alert--error" id="tracking-error">
        <span class="tracking-alert__icon">⚠️</span>
        <div>
          <p class="tracking-alert__title">Something went wrong</p>
          <p class="tracking-alert__text">{{ store.error }}</p>
        </div>
      </div>

      <!-- Not Found State -->
      <div v-if="store.notFound" class="tracking-alert tracking-alert--warning" id="tracking-not-found">
        <span class="tracking-alert__icon">🔍</span>
        <div>
          <p class="tracking-alert__title">Package Not Found</p>
          <p class="tracking-alert__text">
            No package was found with tracking ID
            <code>{{ trackingId }}</code>.
            Please double-check and try again.
          </p>
        </div>
      </div>

      <!-- Result Card -->
      <Transition name="result">
        <div v-if="store.result" class="result-card" id="tracking-result">
          <!-- Status Header -->
          <div class="result-card__status-header">
            <div
              class="result-card__status-badge"
              :class="`result-card__status-badge--${getStatusConfig(store.result.currentStatus).variant}`"
            >
              <span class="result-card__status-dot"></span>
              {{ getStatusConfig(store.result.currentStatus).label }}
            </div>
            <button class="result-card__reset-btn" @click="handleReset" title="New search">
              ↻ New Search
            </button>
          </div>

          <!-- Tracking ID -->
          <div class="result-card__tracking-id">
            <span class="result-card__tracking-label">Tracking ID</span>
            <code class="result-card__tracking-value">{{ store.result.trackingId }}</code>
          </div>

          <!-- Info Grid -->
          <div class="result-card__grid">
            <!-- Sender -->
            <div class="result-info">
              <div class="result-info__icon">📤</div>
              <div>
                <p class="result-info__label">From</p>
                <p class="result-info__value">{{ store.result.senderName }}</p>
              </div>
            </div>

            <!-- Receiver -->
            <div class="result-info">
              <div class="result-info__icon">📥</div>
              <div>
                <p class="result-info__label">To</p>
                <p class="result-info__value">{{ store.result.receiverName }}</p>
                <p class="result-info__sub">{{ store.result.receiverAddress }}</p>
              </div>
            </div>

            <!-- Region -->
            <div class="result-info">
              <div class="result-info__icon">🌍</div>
              <div>
                <p class="result-info__label">Region</p>
                <p class="result-info__value">{{ store.result.region.regionName }}</p>
                <p class="result-info__sub">Code: {{ store.result.region.regionCode }}</p>
              </div>
            </div>

            <!-- Location -->
            <div class="result-info">
              <div class="result-info__icon">📍</div>
              <div>
                <p class="result-info__label">Current Location</p>
                <p class="result-info__value">{{ store.result.currentLocation || 'Origin facility' }}</p>
              </div>
            </div>

            <!-- Created -->
            <div class="result-info">
              <div class="result-info__icon">📅</div>
              <div>
                <p class="result-info__label">Shipped On</p>
                <p class="result-info__value">{{ formatDate(store.result.createdAt) }}</p>
              </div>
            </div>

            <!-- Last Updated -->
            <div class="result-info">
              <div class="result-info__icon">🕐</div>
              <div>
                <p class="result-info__label">Last Updated</p>
                <p class="result-info__value">{{ formatDate(store.result.updatedAt) }}</p>
              </div>
            </div>
          </div>

          <!-- Delay Banner -->
          <div v-if="store.result.delayReason" class="result-card__delay" id="delay-banner">
            <div class="result-card__delay-header">
              <span>⚠️</span>
              <strong>Delivery Delayed</strong>
            </div>
            <p class="result-card__delay-reason">{{ store.result.delayReason }}</p>
          </div>
        </div>
      </Transition>

      <!-- Footer -->
      <p class="tracking-page__footer">
        © {{ new Date().getFullYear() }} CourierTrack — Reliable delivery, every time.
      </p>
    </div>
  </div>
</template>

<style scoped>
/* ─── Full-Page Public Layout ──────────────────────────── */
.tracking-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: var(--space-xl);
}

/* ─── Animated Background Shapes ───────────────────────── */
.tracking-page__bg {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.bg-shape {
  position: absolute;
  border-radius: 50%;
  filter: blur(120px);
  opacity: 0.15;
}

.bg-shape--1 {
  width: 500px;
  height: 500px;
  background: var(--color-accent);
  top: -10%;
  right: -5%;
  animation: float 20s ease-in-out infinite;
}

.bg-shape--2 {
  width: 400px;
  height: 400px;
  background: var(--color-purple);
  bottom: -10%;
  left: -5%;
  animation: float 25s ease-in-out infinite reverse;
}

.bg-shape--3 {
  width: 300px;
  height: 300px;
  background: var(--color-cyan);
  top: 40%;
  left: 50%;
  animation: float 18s ease-in-out infinite 5s;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33%      { transform: translate(30px, -20px) scale(1.05); }
  66%      { transform: translate(-20px, 15px) scale(0.95); }
}

/* ─── Content Container ────────────────────────────────── */
.tracking-page__content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-lg);
}

/* ─── Brand ────────────────────────────────────────────── */
.tracking-page__brand {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-sm);
}

.tracking-page__brand-icon {
  font-size: 1.75rem;
}

.tracking-page__brand-name {
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--color-text-primary);
}

/* ─── Hero ─────────────────────────────────────────────── */
.tracking-hero {
  text-align: center;
}

.tracking-hero__title {
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  background: linear-gradient(135deg, var(--color-text-primary) 0%, var(--color-accent) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.tracking-hero__subtitle {
  color: var(--color-text-secondary);
  font-size: 0.9375rem;
  margin-top: var(--space-xs);
  line-height: 1.5;
}

/* ─── Search Card ──────────────────────────────────────── */
.tracking-card {
  width: 100%;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-xl);
  backdrop-filter: blur(8px);
  box-shadow: var(--shadow-lg);
}

.tracking-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

/* ─── Form Group ───────────────────────────────────────── */
.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.form-group__label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  letter-spacing: 0.02em;
}

.tracking-input-wrap {
  position: relative;
}

.tracking-input-wrap__icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1rem;
  pointer-events: none;
}

.form-group__input {
  width: 100%;
  padding: var(--space-sm) var(--space-md);
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-primary);
  font-family: inherit;
  font-size: 0.875rem;
  transition: all var(--transition-fast);
  outline: none;
}

.tracking-input {
  padding-left: 40px;
  font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 0.8125rem;
  letter-spacing: 0.02em;
}

.form-group__input::placeholder {
  color: var(--color-text-muted);
}

.form-group__input:focus {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px var(--color-accent-soft);
}

.form-group--error .form-group__input {
  border-color: var(--color-danger);
}

.form-group--error .form-group__input:focus {
  box-shadow: 0 0 0 3px var(--color-danger-soft);
}

.form-group__error {
  font-size: 0.75rem;
  color: var(--color-danger);
  font-weight: 500;
}

/* ─── Captcha Checkbox ─────────────────────────────────── */
.captcha-wrap {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.captcha-checkbox {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
  user-select: none;
}

.captcha-checkbox:hover {
  border-color: var(--color-border-hover);
  background: var(--color-bg-card-hover);
}

.captcha-wrap--error .captcha-checkbox {
  border-color: var(--color-danger);
}

.captcha-checkbox__input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.captcha-checkbox__box {
  width: 24px;
  height: 24px;
  border: 2px solid var(--color-border-hover);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all var(--transition-fast);
  background: var(--color-bg-card);
}

.captcha-checkbox__input:checked + .captcha-checkbox__box {
  background: var(--color-success);
  border-color: var(--color-success);
}

.captcha-checkbox__check {
  color: white;
  font-size: 0.875rem;
  font-weight: 800;
  line-height: 1;
}

.captcha-checkbox__text {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text-secondary);
}

/* ─── Button ───────────────────────────────────────────── */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  border: none;
  border-radius: var(--radius-sm);
  font-family: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn--primary {
  background: var(--color-accent);
  color: white;
}

.btn--primary:hover:not(:disabled) {
  background: #5558e6;
  box-shadow: 0 4px 14px rgba(99, 102, 241, 0.35);
}

.btn--full { width: 100%; }

.btn--lg {
  padding: var(--space-md) var(--space-xl);
  font-size: 0.9375rem;
  min-height: 48px;
  border-radius: var(--radius-md);
}

.btn__spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ─── Alert Banners ────────────────────────────────────── */
.tracking-alert {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  border-radius: var(--radius-md);
  animation: slide-in 0.3s ease;
}

.tracking-alert--error {
  background: var(--color-danger-soft);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: var(--color-danger);
}

.tracking-alert--warning {
  background: var(--color-warning-soft);
  border: 1px solid rgba(245, 158, 11, 0.2);
  color: var(--color-warning);
}

.tracking-alert__icon {
  font-size: 1.25rem;
  flex-shrink: 0;
  margin-top: 1px;
}

.tracking-alert__title {
  font-weight: 700;
  font-size: 0.875rem;
}

.tracking-alert__text {
  font-size: 0.8125rem;
  margin-top: 2px;
  line-height: 1.5;
  opacity: 0.9;
}

.tracking-alert__text code {
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 0.75rem;
  background: rgba(0, 0, 0, 0.15);
  padding: 2px 6px;
  border-radius: 4px;
  word-break: break-all;
}

/* ─── Result Card ──────────────────────────────────────── */
.result-card {
  width: 100%;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-xl);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
  box-shadow: var(--shadow-lg);
}

.result-card__status-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
}

.result-card__status-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  border-radius: 24px;
  font-size: 0.8125rem;
  font-weight: 700;
  text-transform: capitalize;
}

.result-card__status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.result-card__status-badge--pending {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}
.result-card__status-badge--pending .result-card__status-dot { background: var(--color-warning); }

.result-card__status-badge--active {
  background: var(--color-cyan-soft);
  color: var(--color-cyan);
}
.result-card__status-badge--active .result-card__status-dot { background: var(--color-cyan); }

.result-card__status-badge--success {
  background: var(--color-success-soft);
  color: var(--color-success);
}
.result-card__status-badge--success .result-card__status-dot { background: var(--color-success); }

.result-card__status-badge--danger {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
.result-card__status-badge--danger .result-card__status-dot { background: var(--color-danger); }

.result-card__status-badge--info {
  background: var(--color-info-soft);
  color: var(--color-info);
}
.result-card__status-badge--info .result-card__status-dot { background: var(--color-info); }

.result-card__reset-btn {
  background: none;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: var(--space-xs) var(--space-md);
  color: var(--color-text-secondary);
  font-family: inherit;
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.result-card__reset-btn:hover {
  border-color: var(--color-border-hover);
  color: var(--color-text-primary);
  background: var(--color-bg-card-hover);
}

/* Tracking ID display */
.result-card__tracking-id {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  padding: var(--space-sm) var(--space-md);
  background: var(--color-bg-elevated);
  border-radius: var(--radius-sm);
}

.result-card__tracking-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.result-card__tracking-value {
  font-size: 0.8125rem;
  font-weight: 600;
  font-family: 'SF Mono', 'Fira Code', monospace;
  color: var(--color-accent);
  word-break: break-all;
}

/* Info Grid */
.result-card__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-md);
}

@media (max-width: 500px) {
  .result-card__grid {
    grid-template-columns: 1fr;
  }
}

.result-info {
  display: flex;
  gap: var(--space-sm);
  padding: var(--space-md);
  background: var(--color-bg-elevated);
  border-radius: var(--radius-md);
  transition: background var(--transition-fast);
}

.result-info:hover {
  background: var(--color-bg-card-hover);
}

.result-info__icon {
  font-size: 1.25rem;
  flex-shrink: 0;
  margin-top: 1px;
}

.result-info__label {
  font-size: 0.6875rem;
  font-weight: 600;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.result-info__value {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin-top: 2px;
}

.result-info__sub {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
  margin-top: 1px;
  line-height: 1.4;
}

/* Delay Banner */
.result-card__delay {
  padding: var(--space-md) var(--space-lg);
  background: var(--color-danger-soft);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: var(--radius-md);
}

.result-card__delay-header {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  color: var(--color-danger);
  font-size: 0.875rem;
}

.result-card__delay-reason {
  font-size: 0.8125rem;
  color: var(--color-danger);
  opacity: 0.85;
  margin-top: var(--space-xs);
  line-height: 1.5;
}

/* ─── Footer ───────────────────────────────────────────── */
.tracking-page__footer {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  text-align: center;
  margin-top: var(--space-lg);
}

/* ─── Animations ───────────────────────────────────────── */
@keyframes slide-in {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.result-enter-active {
  animation: slide-in 0.4s ease;
}

.result-leave-active {
  transition: opacity 0.2s ease;
}

.result-leave-to {
  opacity: 0;
}
</style>
