<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import api from '../api';
import { success, error } from '../notify';

const router = useRouter();

const firstName = ref('');
const lastName = ref('');
const email = ref('');
const mobileNo = ref('');
const password = ref('');
const confirmPassword = ref('');

const touched = ref({
  firstName: false,
  lastName: false,
  email: false,
  mobileNo: false,
  password: false,
  confirmPassword: false,
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_RE = /^\d{11}$/;

function validate() {
  const next = {};
  if (!firstName.value.trim()) next.firstName = 'First name is required.';
  if (!lastName.value.trim()) next.lastName = 'Last name is required.';
  const emailValue = email.value.trim();
  if (!emailValue) next.email = 'Email is required.';
  else if (!EMAIL_RE.test(emailValue)) next.email = 'Enter a valid email address.';
  const mobileValue = mobileNo.value.trim();
  if (!mobileValue) next.mobileNo = 'Mobile number is required.';
  else if (!MOBILE_RE.test(mobileValue)) next.mobileNo = 'Mobile number must be 11 digits.';
  if (!password.value) next.password = 'Password is required.';
  else if (password.value.length < 8) next.password = 'Password must be at least 8 characters.';
  if (!confirmPassword.value) next.confirmPassword = 'Please confirm your password.';
  else if (confirmPassword.value !== password.value) next.confirmPassword = 'Passwords do not match.';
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
    await api.post('/users/register', {
      firstName: firstName.value.trim(),
      lastName: lastName.value.trim(),
      email: email.value.trim().toLowerCase(),
      mobileNo: mobileNo.value.trim(),
      password: password.value,
    });
    success('Registration successful. Please log in.');
    router.push({ name: 'Login' });
  } catch (err) {
    error(err.response?.data?.error || 'Registration failed.');
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1 class="auth-heading">Register</h1>
      <form @submit.prevent="handleSubmit" class="auth-form" novalidate>
        <div class="field">
          <label for="register-first-name">First Name</label>
          <input
            id="register-first-name"
            v-model="firstName"
            type="text"
            autocomplete="given-name"
            maxlength="100"
            :class="{ invalid: touched.firstName && fieldErrors.firstName }"
            @blur="markTouched('firstName')"
          />
          <p v-if="touched.firstName && fieldErrors.firstName" class="inline-error">{{ fieldErrors.firstName }}</p>
        </div>

        <div class="field">
          <label for="register-last-name">Last Name</label>
          <input
            id="register-last-name"
            v-model="lastName"
            type="text"
            autocomplete="family-name"
            maxlength="100"
            :class="{ invalid: touched.lastName && fieldErrors.lastName }"
            @blur="markTouched('lastName')"
          />
          <p v-if="touched.lastName && fieldErrors.lastName" class="inline-error">{{ fieldErrors.lastName }}</p>
        </div>

        <div class="field">
          <label for="register-email">Email</label>
          <input
            id="register-email"
            v-model="email"
            type="email"
            autocomplete="email"
            :class="{ invalid: touched.email && fieldErrors.email }"
            @blur="markTouched('email')"
          />
          <p v-if="touched.email && fieldErrors.email" class="inline-error">{{ fieldErrors.email }}</p>
        </div>

        <div class="field">
          <label for="register-mobile">Mobile No (11 digits)</label>
          <input
            id="register-mobile"
            v-model="mobileNo"
            type="tel"
            autocomplete="tel"
            inputmode="numeric"
            maxlength="11"
            :class="{ invalid: touched.mobileNo && fieldErrors.mobileNo }"
            @blur="markTouched('mobileNo')"
          />
          <p v-if="touched.mobileNo && fieldErrors.mobileNo" class="inline-error">{{ fieldErrors.mobileNo }}</p>
        </div>

        <div class="field">
          <label for="register-password">Password</label>
          <input
            id="register-password"
            v-model="password"
            type="password"
            autocomplete="new-password"
            :class="{ invalid: touched.password && fieldErrors.password }"
            @blur="markTouched('password')"
          />
          <p v-if="touched.password && fieldErrors.password" class="inline-error">{{ fieldErrors.password }}</p>
        </div>

        <div class="field">
          <label for="register-confirm-password">Confirm Password</label>
          <input
            id="register-confirm-password"
            v-model="confirmPassword"
            type="password"
            autocomplete="new-password"
            :class="{ invalid: touched.confirmPassword && fieldErrors.confirmPassword }"
            @blur="markTouched('confirmPassword')"
          />
          <p v-if="touched.confirmPassword && fieldErrors.confirmPassword" class="inline-error">{{ fieldErrors.confirmPassword }}</p>
        </div>

        <button
          type="submit"
          class="btn-register"
          :disabled="isLoading || !isFormValid"
        >
          Register
        </button>
      </form>

      <p class="auth-footer">
        Already have an account?
        <router-link :to="{ name: 'Login' }">Login</router-link>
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

.input-base:focus-visible {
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

.btn-register {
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

.btn-register:hover:not(:disabled) {
  background: var(--color-obsidian);
}

.btn-register:active:not(:disabled) {
  transform: scale(0.98);
}

.btn-register:disabled {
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
