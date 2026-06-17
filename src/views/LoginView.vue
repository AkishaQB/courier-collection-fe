<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const email = ref('')
const password = ref('')
const touched = ref(false)
const showPassword = ref(false)

const emailError = computed(() => {
  if (!email.value.trim()) return 'Email is required'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) return 'Invalid email format'
  return ''
})

const passwordError = computed(() => {
  if (!password.value) return 'Password is required'
  return ''
})

const isValid = computed(() => !emailError.value && !passwordError.value)

async function handleSubmit() {
  touched.value = true
  if (!isValid.value) return

  const success = await auth.login(email.value, password.value)
  if (success) {
    router.push('/')
  }
}
</script>

<template>
  <div class="login-page">
    <!-- Background shapes -->
    <div class="login-page__bg">
      <div class="bg-shape bg-shape--1"></div>
      <div class="bg-shape bg-shape--2"></div>
    </div>

    <div class="login-page__content">
      <!-- Brand -->
      <div class="login-page__brand">
        <span class="login-page__brand-icon">📦</span>
        <span class="login-page__brand-name">CourierTrack</span>
      </div>

      <!-- Login Card -->
      <div class="login-card" id="login-card">
        <h1 class="login-card__title">Welcome back</h1>
        <p class="login-card__subtitle">Sign in to access the front office</p>

        <!-- API Error -->
        <div v-if="auth.error" class="login-card__error" id="login-error">
          <span>⚠️</span>
          <span>{{ auth.error }}</span>
        </div>

        <form @submit.prevent="handleSubmit" class="login-form">
          <!-- Email -->
          <div class="form-group" :class="{ 'form-group--error': touched && emailError }">
            <label class="form-group__label" for="login-email">Email</label>
            <input
              id="login-email"
              v-model="email"
              type="email"
              class="form-group__input"
              placeholder="admin@couriertrack.com"
              autocomplete="email"
            />
            <p v-if="touched && emailError" class="form-group__error-text">{{ emailError }}</p>
          </div>

          <!-- Password -->
          <div class="form-group" :class="{ 'form-group--error': touched && passwordError }">
            <label class="form-group__label" for="login-password">Password</label>
            <div class="password-wrap">
              <input
                id="login-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                class="form-group__input"
                placeholder="Enter your password"
                autocomplete="current-password"
              />
              <button
                type="button"
                class="password-toggle"
                @click="showPassword = !showPassword"
                tabindex="-1"
              >
                {{ showPassword ? '🙈' : '👁️' }}
              </button>
            </div>
            <p v-if="touched && passwordError" class="form-group__error-text">{{ passwordError }}</p>
          </div>

          <!-- Submit -->
          <button
            type="submit"
            class="btn btn--primary btn--full btn--lg"
            :disabled="auth.loading"
            id="login-submit-btn"
          >
            <span v-if="auth.loading" class="btn__spinner"></span>
            {{ auth.loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <!-- Hint -->
        <p class="login-card__hint">
          Default: <code>admin@couriertrack.com</code> / <code>admin123</code>
        </p>
      </div>

      <!-- Public tracking link -->
      <p class="login-page__track-link">
        Need to track a package?
        <RouterLink to="/track">Track here →</RouterLink>
      </p>
    </div>
  </div>
</template>

<style scoped>
/* ─── Full-Page Login Layout ───────────────────────────── */
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: var(--space-xl);
}

.login-page__bg {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.bg-shape {
  position: absolute;
  border-radius: 50%;
  filter: blur(120px);
  opacity: 0.12;
}

.bg-shape--1 {
  width: 500px;
  height: 500px;
  background: var(--color-accent);
  top: -15%;
  left: -5%;
  animation: float 22s ease-in-out infinite;
}

.bg-shape--2 {
  width: 400px;
  height: 400px;
  background: var(--color-purple);
  bottom: -15%;
  right: -5%;
  animation: float 26s ease-in-out infinite reverse;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33%      { transform: translate(20px, -15px) scale(1.03); }
  66%      { transform: translate(-15px, 10px) scale(0.97); }
}

.login-page__content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-lg);
}

/* ─── Brand ────────────────────────────────────────────── */
.login-page__brand {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-sm);
}

.login-page__brand-icon { font-size: 1.75rem; }

.login-page__brand-name {
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--color-text-primary);
}

/* ─── Login Card ───────────────────────────────────────── */
.login-card {
  width: 100%;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-2xl);
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.login-card__title {
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  text-align: center;
}

.login-card__subtitle {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
  text-align: center;
  margin-top: -0.75rem;
}

.login-card__error {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  background: var(--color-danger-soft);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: var(--radius-sm);
  color: var(--color-danger);
  font-size: 0.8125rem;
  font-weight: 500;
}

.login-card__hint {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  text-align: center;
}

.login-card__hint code {
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 0.6875rem;
  background: var(--color-bg-elevated);
  padding: 2px 6px;
  border-radius: 4px;
  color: var(--color-text-secondary);
}

/* ─── Form ─────────────────────────────────────────────── */
.login-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.form-group__label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-text-secondary);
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

.form-group__error-text {
  font-size: 0.75rem;
  color: var(--color-danger);
  font-weight: 500;
}

/* Password toggle */
.password-wrap {
  position: relative;
}

.password-wrap .form-group__input {
  padding-right: 44px;
}

.password-toggle {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  padding: 4px;
  border-radius: 4px;
  transition: background var(--transition-fast);
}

.password-toggle:hover {
  background: var(--color-bg-card-hover);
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

.btn:disabled { opacity: 0.5; cursor: not-allowed; }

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

/* ─── Track Link ───────────────────────────────────────── */
.login-page__track-link {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.login-page__track-link a {
  color: var(--color-accent);
  font-weight: 600;
}

.login-page__track-link a:hover {
  color: #818cf8;
}
</style>
