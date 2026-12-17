<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';
import { SHOP_NAME } from '../config';

const store = useUserStore();
const router = useRouter();

const isLoggedIn = computed(() => store.id !== null);
const isAdmin = computed(() => store.isAdmin === true);
const menuOpen = ref(false);

function toggleMenu() {
  menuOpen.value = !menuOpen.value;
}

function closeMenu() {
  menuOpen.value = false;
}

function logout() {
  store.logout();
  router.push({ name: 'Login' });
}
</script>

<template>
  <nav class="navbar">
    <div class="navbar-top">
        <router-link to="/" class="brand" :aria-label="SHOP_NAME">
          <img src="/nexora-horizontal.svg" :alt="SHOP_NAME" class="brand-logo" />
        </router-link>
      <button
        class="nav-toggle"
        aria-label="Toggle menu"
        :aria-expanded="menuOpen"
        aria-controls="nav-menu"
        @click="toggleMenu"
      >
        <span class="nav-toggle-bar" :class="{ open: menuOpen }"></span>
      </button>
    </div>
    <div class="nav-menu" id="nav-menu" :class="{ open: menuOpen }">
      <template v-if="!isLoggedIn">
        <router-link to="/" @click="closeMenu">Home</router-link>
        <router-link to="/products" @click="closeMenu">Products</router-link>
        <router-link to="/login" @click="closeMenu">Login</router-link>
        <router-link to="/register" @click="closeMenu" class="nav-button">Register</router-link>
      </template>
      <template v-else-if="isAdmin">
        <router-link to="/" @click="closeMenu">Home</router-link>
        <router-link to="/products" @click="closeMenu">Admin Dashboard</router-link>
        <router-link to="/logout" @click="closeMenu">Logout</router-link>
      </template>
      <template v-else>
        <router-link to="/" @click="closeMenu">Home</router-link>
        <router-link to="/products" @click="closeMenu">Products</router-link>
        <router-link to="/cart" @click="closeMenu">Cart</router-link>
        <router-link to="/orders" @click="closeMenu">Orders</router-link>
        <router-link to="/logout" @click="closeMenu">Logout</router-link>
      </template>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 10;
  height: var(--height-navbar);
  background: var(--color-paper-white);
  border-bottom: 1px solid var(--color-mist);
  padding: 0 var(--spacing-16);
}

.navbar-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-16);
}

.brand {
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 16px;
  letter-spacing: 0.057em;
  color: var(--color-carbon-ink);
  text-decoration: none;
  display: inline-flex;
  align-items: center;
}

.brand-logo {
  display: block;
  height: 32px;
  width: auto;
}

.nav-toggle {
  display: none;
  align-items: center;
  padding: var(--spacing-12);
  background: none;
  border: none;
  cursor: pointer;
}

.nav-toggle-bar {
  display: block;
  width: 24px;
  height: 2px;
  background: var(--color-carbon-ink);
  border-radius: 2px;
  position: relative;
}

.nav-toggle-bar::before,
.nav-toggle-bar::after {
  content: '';
  position: absolute;
  left: 0;
  width: 24px;
  height: 2px;
  background: var(--color-carbon-ink);
  border-radius: 2px;
}

.nav-toggle-bar::before { top: -7px; }
.nav-toggle-bar::after { bottom: -7px; }

.nav-toggle-bar.open { background: transparent; }
.nav-toggle-bar.open::before { top: 0; transform: rotate(45deg); }
.nav-toggle-bar.open::after { bottom: 0; transform: rotate(-45deg); }

.nav-menu {
  display: flex;
  gap: var(--spacing-24);
  align-items: center;
  flex-shrink: 0;
}

.nav-menu a {
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 16px;
  letter-spacing: 0.057em;
  color: var(--color-slate);
  text-decoration: none;
}

.nav-menu a.router-link-active,
.nav-menu a.router-link-exact-active {
  color: var(--color-carbon-ink);
}

/* Ghost button for the main signup action: flat, 4px radius, no fill. */
.nav-menu a.nav-button {
  padding: var(--spacing-8) var(--spacing-16);
  border: 1px solid var(--color-slate);
  border-radius: var(--radius-buttons);
  color: var(--color-carbon-ink);
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.nav-menu a.nav-button:hover {
  background-color: var(--color-fog);
  border-color: var(--color-carbon-ink);
}

.nav-menu a.nav-button:active {
  background-color: var(--color-mist);
}

/* Mobile: stacked in-flow menu below the brand row, toggled with the hamburger.
   Kept in the normal flow so it pushes page content down instead of overlapping it. */
@media (max-width: 768px) {
  .navbar {
    height: auto;
    flex-direction: column;
    align-items: stretch;
    justify-content: flex-start;
  }

  .nav-toggle {
    display: flex;
  }

  .nav-menu {
    display: none;
    width: 100%;
    flex-direction: column;
    align-items: stretch;
    gap: 0;
    border-top: 1px solid var(--color-mist);
  }

  .nav-menu.open {
    display: flex;
  }

  .nav-menu a {
    display: block;
    padding: var(--spacing-16) 0;
    border-bottom: 1px solid var(--color-mist);
  }

  .nav-menu a:last-child {
    border-bottom: none;
  }

  /* In the stacked mobile menu Register goes back to a plain row. */
  .nav-menu a.nav-button {
    padding: var(--spacing-16) 0;
    border: none;
    border-radius: 0;
    background: none;
  }
}

/* Nav link hover (soft fill chip) and current-page underline.
   Paint only: padding is cancelled by negative margin so link positions do not change. */
.nav-menu a:not(.nav-button) {
  padding: var(--spacing-4) var(--spacing-8);
  margin: calc(var(--spacing-4) * -1) calc(var(--spacing-8) * -1);
  border-radius: var(--radius-buttons);
  transition: background-color 0.15s ease;
}

.nav-menu a.router-link-active:not(.nav-button),
.nav-menu a.router-link-exact-active:not(.nav-button) {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 6px;
}

@media (hover: hover) {
  .nav-menu a:not(.nav-button):not(.router-link-active):not(.router-link-exact-active):hover {
    background-color: var(--color-fog);
  }
  .nav-menu a:not(.nav-button):not(.router-link-active):not(.router-link-exact-active):active {
    background-color: var(--color-mist);
  }
}

/* Stacked mobile menu: keep the existing row padding and dividers; extend only the hover fill 8px sideways. */
@media (max-width: 768px) {
  .nav-menu a:not(.nav-button) {
    padding: var(--spacing-16) 0;
    margin: 0;
    border-radius: 0;
  }
}

@media (hover: hover) and (max-width: 768px) {
  .nav-menu a:not(.nav-button):not(.router-link-active):not(.router-link-exact-active):hover {
    box-shadow: calc(var(--spacing-8) * -1) 0 0 var(--color-fog), var(--spacing-8) 0 0 var(--color-fog);
  }
}
</style>
