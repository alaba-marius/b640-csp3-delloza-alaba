<script setup>
const year = new Date().getFullYear();
</script>

<template>
  <footer class="footer">
    <div class="container">
      <div class="footer-row">
        <router-link to="/" class="footer-logo-link">
          <img src="/nexora-horizontal-white.svg" alt="Nexora" class="footer-logo" />
        </router-link>
        <div class="footer-links">
          <router-link to="/" class="footer-link">Home</router-link>
          <router-link to="/products" class="footer-link">Products</router-link>
        </div>
      </div>
      <div class="footer-divider"></div>
      <p class="footer-copyright">© {{ year }} Nexora</p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: var(--color-true-black);
  color: var(--color-paper-white);
  border-top: 1px solid var(--color-slate);
  padding: var(--spacing-48) 0;
  margin-top: var(--spacing-64);
}

.footer > .container {
  max-width: var(--page-max-width);
  margin: 0 auto;
  padding: 0 var(--spacing-16);
}

.footer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-24);
}

.footer-logo {
  height: 24px;
  width: auto;
}

.footer-links {
  display: flex;
  gap: var(--spacing-24);
}

.footer-link {
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 14px;
  letter-spacing: 0.057em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--color-paper-white), transparent 20%);
  text-decoration: none;
  transition: color 150ms;
}

.footer-link:hover {
  color: var(--color-paper-white);
}

.footer-link:focus-visible {
  outline: 2px solid var(--color-paper-white);
  outline-offset: 2px;
}

.footer-divider {
  border-top: 1px solid var(--color-slate);
  margin: var(--spacing-24) 0;
}

.footer-copyright {
  font-family: var(--font-geist);
  font-size: 14px;
  color: color-mix(in srgb, var(--color-paper-white), transparent 40%);
  margin: 0;
}

/* White at 0.6 opacity on black is ~7.4:1 contrast, above the 4.5:1 bar. */
@media (max-width: 768px) {
  .footer-row {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-16);
  }

  .footer-links {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-12);
  }
}
</style>
