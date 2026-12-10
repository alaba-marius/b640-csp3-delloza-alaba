<script setup>
import AppNavbar from './components/AppNavbar.vue';
</script>

<template>
  <div class="app">
    <div class="announcement">Gadgets &amp; Accessories</div>
    <div class="container">
      <AppNavbar />
      <router-view />
    </div>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.announcement {
  min-height: var(--height-announcement);
  padding: 0 var(--spacing-16);
  background: var(--color-carbon-ink);
  color: var(--color-paper-white);
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 14px;
  letter-spacing: 0.057em;
  text-transform: uppercase;
  display: flex;
  align-items: center;
  justify-content: center;
}

.container {
  max-width: var(--page-max-width);
  margin: 0 auto;
  padding: 0 var(--spacing-16);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
</style>
