<script setup>
</script>

<template>
  <section class="error-page">
    <h1 class="error-heading">Page not found</h1>
    <p class="error-message">The page you are looking for does not exist or has moved.</p>
    <div class="error-actions">
      <router-link to="/" class="error-link">Home</router-link>
      <router-link :to="{ name: 'Products' }" class="error-link">Browse products</router-link>
    </div>
  </section>
</template>

<style scoped>
.error-page {
  padding-top: var(--spacing-24);
}

.error-heading {
  margin: 0 0 var(--spacing-24) 0;
  font-family: var(--font-exposure-style-serif-exposure-10);
  font-style: italic;
  font-weight: var(--font-weight-regular);
  font-size: var(--text-heading-lg);
  line-height: 1.10;
  letter-spacing: -0.025em;
  color: var(--color-carbon-ink);
}

.error-message {
  margin: 0 0 var(--spacing-20) 0;
  font-family: var(--font-geist);
  font-size: 16px;
  line-height: 1.5;
  color: var(--color-carbon-ink);
}

.error-actions {
  display: flex;
  gap: var(--spacing-12);
  flex-wrap: wrap;
}

.error-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: var(--spacing-8) var(--spacing-16);
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 14px;
  letter-spacing: 0.038em;
  text-transform: uppercase;
  color: var(--color-carbon-ink);
  border: 1px solid var(--color-ash-border);
  border-radius: var(--radius-buttons);
  background: var(--color-paper-white);
  text-decoration: none;
  cursor: pointer;
  transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease;
}

.error-link:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

.error-link:hover {
  border-color: var(--color-carbon-ink);
}
</style>
