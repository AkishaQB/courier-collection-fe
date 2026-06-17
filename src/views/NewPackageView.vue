<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { usePackageStore } from '@/stores/package'
import type { CreatePackageInput, CreatePackageResult, PaymentMethod } from '@/types'

const store = usePackageStore()

// ─── Form state ──────────────────────────────────────────
const form = reactive<CreatePackageInput>({
  senderName: '',
  senderAddress: '',
  receiverName: '',
  receiverAddress: '',
  weightKg: 0,
  regionId: '',
  paymentMethod: 'cash',
})

const touched = reactive<Record<string, boolean>>({})

// ─── Success modal ───────────────────────────────────────
const showSuccess = ref(false)
const result = ref<CreatePackageResult | null>(null)
const copied = ref('')

// ─── Validation ──────────────────────────────────────────
const errors = computed(() => {
  const e: Record<string, string> = {}
  if (!form.senderName.trim()) e.senderName = 'Sender name is required'
  if (!form.senderAddress.trim()) e.senderAddress = 'Sender address is required'
  if (!form.receiverName.trim()) e.receiverName = 'Receiver name is required'
  if (!form.receiverAddress.trim()) e.receiverAddress = 'Receiver address is required'
  if (!form.weightKg || form.weightKg <= 0) e.weightKg = 'Weight must be greater than 0'
  if (!form.regionId) e.regionId = 'Please select a region'
  if (!form.paymentMethod) e.paymentMethod = 'Please select a payment method'
  return e
})

const isValid = computed(() => Object.keys(errors.value).length === 0)

const estimatedCost = computed(() => {
  if (form.weightKg > 0) return (form.weightKg * 50).toFixed(2)
  return '0.00'
})

// ─── Actions ─────────────────────────────────────────────
function markTouched(field: string) {
  touched[field] = true
}

async function handleSubmit() {
  // Touch all fields to show validation
  Object.keys(errors.value).forEach((k) => (touched[k] = true))
  if (!isValid.value) return

  const res = await store.createPackage({ ...form })
  if (res) {
    result.value = res
    showSuccess.value = true
    resetForm()
  }
}

function resetForm() {
  form.senderName = ''
  form.senderAddress = ''
  form.receiverName = ''
  form.receiverAddress = ''
  form.weightKg = 0
  form.regionId = ''
  form.paymentMethod = 'cash'
  Object.keys(touched).forEach((k) => (touched[k] = false))
}

function closeModal() {
  showSuccess.value = false
  result.value = null
  copied.value = ''
}

async function copyToClipboard(text: string, field: string) {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = field
    setTimeout(() => (copied.value = ''), 2000)
  } catch {
    // Fallback
  }
}

const paymentMethods: { value: PaymentMethod; label: string; icon: string }[] = [
  { value: 'cash', label: 'Cash', icon: '💵' },
  { value: 'card', label: 'Card', icon: '💳' },
  { value: 'online', label: 'Online', icon: '🌐' },
]

onMounted(() => {
  store.fetchRegions()
})
</script>

<template>
  <div class="new-package">
    <!-- Header -->
    <div class="new-package__header">
      <div>
        <h1 class="new-package__title">New Package</h1>
        <p class="new-package__subtitle">Register a new package for courier collection</p>
      </div>
    </div>

    <!-- API Error -->
    <div v-if="store.createError" class="new-package__error" id="create-error">
      <span>⚠️</span>
      <p>{{ store.createError }}</p>
    </div>

    <!-- Form -->
    <form class="pkg-form" @submit.prevent="handleSubmit" id="new-package-form">
      <!-- Sender Section -->
      <div class="pkg-form__section">
        <div class="pkg-form__section-header">
          <span class="pkg-form__section-icon">📤</span>
          <h2 class="pkg-form__section-title">Sender Details</h2>
        </div>

        <div class="pkg-form__grid">
          <div class="form-group" :class="{ 'form-group--error': touched.senderName && errors.senderName }">
            <label class="form-group__label" for="senderName">Sender Name</label>
            <input
              id="senderName"
              v-model="form.senderName"
              type="text"
              class="form-group__input"
              placeholder="Enter sender's full name"
              @blur="markTouched('senderName')"
            />
            <p v-if="touched.senderName && errors.senderName" class="form-group__error">{{ errors.senderName }}</p>
          </div>

          <div class="form-group form-group--full" :class="{ 'form-group--error': touched.senderAddress && errors.senderAddress }">
            <label class="form-group__label" for="senderAddress">Sender Address</label>
            <textarea
              id="senderAddress"
              v-model="form.senderAddress"
              class="form-group__input form-group__textarea"
              placeholder="Enter sender's full address"
              rows="3"
              @blur="markTouched('senderAddress')"
            ></textarea>
            <p v-if="touched.senderAddress && errors.senderAddress" class="form-group__error">{{ errors.senderAddress }}</p>
          </div>
        </div>
      </div>

      <!-- Receiver Section -->
      <div class="pkg-form__section">
        <div class="pkg-form__section-header">
          <span class="pkg-form__section-icon">📥</span>
          <h2 class="pkg-form__section-title">Receiver Details</h2>
        </div>

        <div class="pkg-form__grid">
          <div class="form-group" :class="{ 'form-group--error': touched.receiverName && errors.receiverName }">
            <label class="form-group__label" for="receiverName">Receiver Name</label>
            <input
              id="receiverName"
              v-model="form.receiverName"
              type="text"
              class="form-group__input"
              placeholder="Enter receiver's full name"
              @blur="markTouched('receiverName')"
            />
            <p v-if="touched.receiverName && errors.receiverName" class="form-group__error">{{ errors.receiverName }}</p>
          </div>

          <div class="form-group form-group--full" :class="{ 'form-group--error': touched.receiverAddress && errors.receiverAddress }">
            <label class="form-group__label" for="receiverAddress">Receiver Address</label>
            <textarea
              id="receiverAddress"
              v-model="form.receiverAddress"
              class="form-group__textarea form-group__input"
              placeholder="Enter receiver's full address"
              rows="3"
              @blur="markTouched('receiverAddress')"
            ></textarea>
            <p v-if="touched.receiverAddress && errors.receiverAddress" class="form-group__error">{{ errors.receiverAddress }}</p>
          </div>
        </div>
      </div>

      <!-- Package Details Section -->
      <div class="pkg-form__section">
        <div class="pkg-form__section-header">
          <span class="pkg-form__section-icon">📦</span>
          <h2 class="pkg-form__section-title">Package Details</h2>
        </div>

        <div class="pkg-form__grid">
          <!-- Weight -->
          <div class="form-group" :class="{ 'form-group--error': touched.weightKg && errors.weightKg }">
            <label class="form-group__label" for="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              v-model.number="form.weightKg"
              type="number"
              step="0.1"
              min="0.1"
              class="form-group__input"
              placeholder="0.0"
              @blur="markTouched('weightKg')"
            />
            <p v-if="touched.weightKg && errors.weightKg" class="form-group__error">{{ errors.weightKg }}</p>
          </div>

          <!-- Region -->
          <div class="form-group" :class="{ 'form-group--error': touched.regionId && errors.regionId }">
            <label class="form-group__label" for="regionId">Destination Region</label>
            <select
              id="regionId"
              v-model="form.regionId"
              class="form-group__input form-group__select"
              @blur="markTouched('regionId')"
            >
              <option value="" disabled>
                {{ store.regionsLoading ? 'Loading regions...' : 'Select a region' }}
              </option>
              <option v-for="r in store.regions" :key="r.id" :value="r.id">
                {{ r.regionName }} ({{ r.regionCode }})
              </option>
            </select>
            <p v-if="touched.regionId && errors.regionId" class="form-group__error">{{ errors.regionId }}</p>
            <p v-if="store.regionsError" class="form-group__error">{{ store.regionsError }}</p>
          </div>

          <!-- Payment Method -->
          <div class="form-group form-group--full" :class="{ 'form-group--error': touched.paymentMethod && errors.paymentMethod }">
            <label class="form-group__label">Payment Method</label>
            <div class="payment-methods">
              <label
                v-for="pm in paymentMethods"
                :key="pm.value"
                class="payment-option"
                :class="{ 'payment-option--active': form.paymentMethod === pm.value }"
              >
                <input
                  type="radio"
                  :value="pm.value"
                  v-model="form.paymentMethod"
                  class="payment-option__radio"
                />
                <span class="payment-option__icon">{{ pm.icon }}</span>
                <span class="payment-option__label">{{ pm.label }}</span>
              </label>
            </div>
            <p v-if="touched.paymentMethod && errors.paymentMethod" class="form-group__error">{{ errors.paymentMethod }}</p>
          </div>
        </div>
      </div>

      <!-- Estimated Cost -->
      <div class="pkg-form__cost-preview" v-if="form.weightKg > 0">
        <div class="cost-preview__row">
          <span class="cost-preview__label">Estimated Cost</span>
          <span class="cost-preview__value">₹ {{ estimatedCost }}</span>
        </div>
        <p class="cost-preview__note">Based on ₹50/kg × {{ form.weightKg }} kg</p>
      </div>

      <!-- Submit -->
      <div class="pkg-form__actions">
        <button
          type="button"
          class="btn btn--ghost"
          @click="resetForm"
          :disabled="store.creating"
        >
          Reset
        </button>
        <button
          type="submit"
          class="btn btn--primary"
          :disabled="store.creating"
          id="submit-package-btn"
        >
          <span v-if="store.creating" class="btn__spinner"></span>
          {{ store.creating ? 'Creating...' : 'Create Package' }}
        </button>
      </div>
    </form>

    <!-- Success Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showSuccess" class="modal-overlay" @click.self="closeModal" id="success-modal">
          <div class="modal">
            <div class="modal__icon-wrap">✅</div>
            <h2 class="modal__title">Package Created!</h2>
            <p class="modal__subtitle">Your package has been registered successfully</p>

            <div class="modal__details">
              <div class="modal__detail-row">
                <span class="modal__detail-label">Tracking ID</span>
                <div class="modal__detail-value-wrap">
                  <code class="modal__detail-value">{{ result?.trackingId }}</code>
                  <button
                    class="modal__copy-btn"
                    :class="{ 'modal__copy-btn--copied': copied === 'tracking' }"
                    @click="copyToClipboard(result?.trackingId || '', 'tracking')"
                  >
                    {{ copied === 'tracking' ? '✓' : '📋' }}
                  </button>
                </div>
              </div>
              <div class="modal__detail-row">
                <span class="modal__detail-label">Bill Number</span>
                <div class="modal__detail-value-wrap">
                  <code class="modal__detail-value">{{ result?.billNumber }}</code>
                  <button
                    class="modal__copy-btn"
                    :class="{ 'modal__copy-btn--copied': copied === 'bill' }"
                    @click="copyToClipboard(result?.billNumber || '', 'bill')"
                  >
                    {{ copied === 'bill' ? '✓' : '📋' }}
                  </button>
                </div>
              </div>
              <div class="modal__detail-row">
                <span class="modal__detail-label">Amount</span>
                <span class="modal__detail-value modal__detail-value--amount">₹ {{ result?.amount?.toFixed(2) }}</span>
              </div>
              <div class="modal__detail-row">
                <span class="modal__detail-label">Status</span>
                <span class="modal__status-badge">{{ result?.status?.replace(/_/g, ' ') }}</span>
              </div>
            </div>

            <button class="btn btn--primary btn--full" @click="closeModal" id="close-success-modal">
              Done
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
/* ─── Page Layout ──────────────────────────────────────── */
.new-package {
  display: flex;
  flex-direction: column;
  gap: var(--space-xl);
  max-width: 800px;
}

.new-package__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.new-package__title {
  font-size: 1.75rem;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.new-package__subtitle {
  color: var(--color-text-secondary);
  margin-top: 2px;
  font-size: 0.875rem;
}

.new-package__error {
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

/* ─── Form Sections ────────────────────────────────────── */
.pkg-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.pkg-form__section {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  transition: border-color var(--transition-base);
}

.pkg-form__section:hover {
  border-color: var(--color-border-hover);
}

.pkg-form__section-header {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-lg);
  padding-bottom: var(--space-md);
  border-bottom: 1px solid var(--color-border);
}

.pkg-form__section-icon {
  font-size: 1.25rem;
}

.pkg-form__section-title {
  font-size: 1rem;
  font-weight: 700;
}

.pkg-form__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-md);
}

@media (max-width: 640px) {
  .pkg-form__grid {
    grid-template-columns: 1fr;
  }
}

/* ─── Form Group ───────────────────────────────────────── */
.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.form-group--full {
  grid-column: 1 / -1;
}

.form-group__label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  letter-spacing: 0.02em;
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

.form-group__textarea {
  resize: vertical;
  min-height: 80px;
}

.form-group__select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%238b8fa3' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 36px;
  cursor: pointer;
}

.form-group__error {
  font-size: 0.75rem;
  color: var(--color-danger);
  font-weight: 500;
}

/* ─── Payment Method Radio Cards ───────────────────────── */
.payment-methods {
  display: flex;
  gap: var(--space-sm);
}

.payment-option {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-xs);
  padding: var(--space-md);
  background: var(--color-bg-elevated);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.payment-option:hover {
  border-color: var(--color-border-hover);
  background: var(--color-bg-card-hover);
}

.payment-option--active {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
}

.payment-option__radio {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.payment-option__icon {
  font-size: 1.5rem;
}

.payment-option__label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-text-secondary);
}

.payment-option--active .payment-option__label {
  color: var(--color-accent);
}

/* ─── Cost Preview ─────────────────────────────────────── */
.pkg-form__cost-preview {
  background: var(--color-accent-soft);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: var(--radius-md);
  padding: var(--space-md) var(--space-lg);
}

.cost-preview__row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cost-preview__label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text-secondary);
}

.cost-preview__value {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--color-accent);
}

.cost-preview__note {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  margin-top: 4px;
}

/* ─── Buttons ──────────────────────────────────────────── */
.pkg-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-md);
  padding-top: var(--space-md);
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-xl);
  border: none;
  border-radius: var(--radius-sm);
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
  min-height: 42px;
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

.btn--ghost {
  background: transparent;
  color: var(--color-text-secondary);
  border: 1px solid var(--color-border);
}

.btn--ghost:hover:not(:disabled) {
  border-color: var(--color-border-hover);
  color: var(--color-text-primary);
  background: var(--color-bg-card);
}

.btn--full {
  width: 100%;
}

.btn__spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ─── Modal ────────────────────────────────────────────── */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(6px);
  padding: var(--space-lg);
}

.modal {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-2xl);
  max-width: 480px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
  box-shadow: var(--shadow-lg);
  animation: modal-in 0.3s ease;
}

@keyframes modal-in {
  from {
    opacity: 0;
    transform: scale(0.92) translateY(10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.modal__icon-wrap {
  font-size: 2.5rem;
}

.modal__title {
  font-size: 1.375rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.modal__subtitle {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
  text-align: center;
}

.modal__details {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  margin: var(--space-md) 0;
}

.modal__detail-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  padding: var(--space-sm) var(--space-md);
  background: var(--color-bg-elevated);
  border-radius: var(--radius-sm);
}

.modal__detail-label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--color-text-secondary);
  white-space: nowrap;
}

.modal__detail-value-wrap {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  min-width: 0;
}

.modal__detail-value {
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--color-text-primary);
  font-family: 'SF Mono', 'Fira Code', monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.modal__detail-value--amount {
  color: var(--color-success);
  font-size: 1rem;
}

.modal__copy-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.875rem;
  padding: 2px 4px;
  border-radius: 4px;
  transition: background var(--transition-fast);
  flex-shrink: 0;
}

.modal__copy-btn:hover {
  background: var(--color-bg-card-hover);
}

.modal__copy-btn--copied {
  color: var(--color-success);
}

.modal__status-badge {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 3px 10px;
  background: var(--color-warning-soft);
  color: var(--color-warning);
  border-radius: 20px;
  text-transform: capitalize;
}

/* ─── Modal Transitions ────────────────────────────────── */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
