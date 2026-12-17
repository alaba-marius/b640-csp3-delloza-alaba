<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';
import api from '../api';
import { success, error } from '../notify';

const router = useRouter();
const store = useUserStore();

const email = ref('');
const password = ref('');

const touched = ref({ email: false, password: false });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate() {
  const next = {};
  const emailValue = email.value.trim();
  if (!emailValue) next.email = 'Email is required.';
  else if (!EMAIL_RE.test(emailValue)) next.email = 'Enter a valid email address.';
  if (!password.value) next.password = 'Password is required.';
  return next;
}

const fieldErrors = computed(() => validate());
const isFormValid = computed(() => Object.keys(fieldErrors.value).length === 0);
const isLoading = ref(false);

function markTouched(field) {
  touched.value[field] = true;
}

async function handleSubmit() {
  if (isLoading.value) return;
  Object.keys(touched.value).forEach((key) => {
    touched.value[key] = true;
  });
  if (!isFormValid.value) return;

  isLoading.value = true;
  try {
    const { data } = await api.post('/users/login', {
      email: email.value.trim().toLowerCase(),
      password: password.value,
    });
    localStorage.setItem('token', data.access);
    await store.loadUser();
    success('Login successful.');
    router.push({ name: 'Products' });
  } catch (err) {
    error(err.response?.data?.error || 'Login failed.');
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1 class="auth-heading">Login</h1>
      <form @submit.prevent="handleSubmit" class="auth-form" novalidate>
        <div class="field">
          <label for="login-email">Email</label>
          <input
            id="login-email"
            v-model="email"
            type="email"
            autocomplete="email"
            :class="{ invalid: touched.email && fieldErrors.email }"
            @blur="markTouched('email')"
          />
          <p v-if="touched.email && fieldErrors.email" class="inline-error">{{ fieldErrors.email }}</p>
        </div>

        <div class="field">
          <label for="login-password">Password</label>
          <input
            id="login-password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            :class="{ invalid: touched.password && fieldErrors.password }"
            @blur="markTouched('password')"
          />
          <p v-if="touched.password && fieldErrors.password" class="inline-error">{{ fieldErrors.password }}</p>
        </div>

        <button
          type="submit"
          class="btn-login"
          :disabled="isLoading || !isFormValid"
        >
          Login
        </button>
      </form>

      <p class="auth-footer">
        No account yet?
        <router-link :to="{ name: 'Register' }">Register</router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: calc(100vh - var(--height-navbar));
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-24) var(--spacing-16);
}

.auth-card {
  width: 100%;
  max-width: 480px;
}

.auth-heading {
  margin: 0 0 var(--spacing-32) 0;
  font-family: var(--font-exposure-style-serif-exposure-10);
  font-style: italic;
  font-weight: var(--font-weight-regular);
  font-size: var(--text-heading-lg);
  line-height: 1.10;
  letter-spacing: -0.025em;
  color: var(--color-carbon-ink);
  text-align: center;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-16);
}

.field {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-4);
}

.field label {
  font-family: var(--font-geist);
  font-size: 14px;
  color: var(--color-carbon-ink);
}

input {
  width: 100%;
  height: 44px;
  border-radius: var(--radius-inputs);
  border: 1px solid var(--color-ash-border);
  background: var(--color-paper-white);
  padding: 0 var(--spacing-12);
  font-family: var(--font-geist);
  font-size: 16px;
  line-height: 1.5;
}

input:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
  border-color: var(--color-carbon-ink);
}

input.invalid {
  border-color: var(--color-ember-red);
}

.inline-error {
  margin: 0;
  font-family: var(--font-geist);
  font-size: 14px;
  color: var(--color-ember-red);
}

.btn-login {
  width: 100%;
  height: 44px;
  margin-top: var(--spacing-8);
  border: none;
  border-radius: var(--radius-buttons);
  background: var(--color-carbon-ink);
  color: var(--color-paper-white);
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 14px;
  letter-spacing: 0.038em;
  text-transform: uppercase;
  transition: background-color 150ms ease, transform 150ms ease;
  cursor: pointer;
}

.btn-login:hover:not(:disabled) {
  background: var(--color-obsidian);
}

.btn-login:active:not(:disabled) {
  transform: scale(0.98);
}

.btn-login:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.auth-footer {
  margin: var(--spacing-24) 0 0 0;
  font-family: var(--font-geist);
  font-size: 14px;
  color: var(--color-graphite);
  text-align: center;
}

.auth-footer a {
  color: var(--color-carbon-ink);
  text-decoration: underline;
}

.auth-footer a:hover {
  opacity: 0.8;
}
</style>
