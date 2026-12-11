<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../api';
import ProductCard from '../components/ProductCard.vue';

const products = ref([]);
const loading = ref(true);
const error = ref(null);

async function fetchProducts() {
  loading.value = true;
  error.value = null;
  try {
    const { data } = await api.get('/products/active');
    products.value = Array.isArray(data) ? data : [];
  } catch (err) {
    error.value = err.message || 'Failed to load products.';
  } finally {
    loading.value = false;
  }
}

onMounted(fetchProducts);

const featured = computed(() => products.value.slice(0, 4));
const hasFeatured = computed(() => !loading.value && !error.value && featured.value.length > 0);
</script>

<template>
  <section class="home-hero">
    <picture class="hero-media">
      <source media="(max-width: 768px)" srcset="/hero-900.webp" />
      <img src="/hero-1600.webp" alt="" class="hero-img" width="1600" height="533" fetchpriority="high" />
    </picture>
    <div class="hero-grid">
      <div class="hero-copy">
        <p class="hero-eyebrow">Nexora</p>
        <h1 class="hero-headline">Keyboards, mice, speakers and webcams.</h1>
        <p class="hero-subtext">Gadgets and accessories for your desk, your commute and your downtime.</p>
        <router-link to="/products" class="hero-btn">Shop products</router-link>
      </div>
    </div>
  </section>

  <section v-if="hasFeatured" class="home-featured">
    <h2 class="section-heading">Featured</h2>
    <div class="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">
      <div v-for="product in featured" :key="product._id" class="col">
        <ProductCard :product="product" />
      </div>
    </div>
  </section>

  <section class="home-manifesto">
    <p class="manifesto-text">Pick the gear. Skip the filler.</p>
    <router-link to="/products" class="manifesto-btn">Shop products</router-link>
  </section>
</template>

<style scoped>
.home-hero { position: relative; overflow: hidden; background: #050505; color: var(--color-paper-white); }
.hero-media { position: absolute; inset: 0; display: block; }
.hero-img { width: 100%; height: 100%; object-fit: cover; object-position: right center; display: block; }
.hero-media::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #050505 0%, rgba(5, 5, 5, 0.85) 32%, rgba(5, 5, 5, 0) 62%); }
.hero-grid { position: relative; display: grid; grid-template-columns: minmax(0, 520px); align-items: center; min-height: 460px; padding: var(--spacing-64) var(--spacing-32); }

@media (max-width: 768px) {
  .home-hero { display: flex; flex-direction: column; }
  .hero-media { position: relative; inset: auto; order: 2; height: 220px; }
  .hero-media::after { background: linear-gradient(180deg, #050505 0%, rgba(5, 5, 5, 0) 45%); }
  .hero-img { object-position: 78% center; }
  .hero-grid { order: 1; min-height: 0; padding: var(--spacing-48) var(--spacing-16) var(--spacing-24); }
}

@media (min-width: 1024px) {
  .hero-headline {
    padding-right: var(--spacing-20);
  }
}

.hero-eyebrow {
  margin: 0 0 var(--spacing-12) 0;
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 14px;
  letter-spacing: 0.038em;
  text-transform: uppercase;
  color: var(--color-paper-white);
  opacity: 0.8;
}

.hero-headline {
  margin: 0 0 var(--spacing-16) 0;
  font-family: var(--font-exposure-style-serif-exposure-10);
  font-style: italic;
  font-weight: var(--font-weight-regular);
  font-size: clamp(32px, 7vw, 48px);
  line-height: 1.10;
  letter-spacing: -0.025em;
  color: var(--color-paper-white);
  max-width: 100%;
}

.hero-subtext {
  margin: 0;
  font-family: var(--font-geist);
  font-weight: var(--font-weight-regular);
  font-size: 16px;
  line-height: 1.5;
  color: var(--color-paper-white);
  opacity: 0.8;
}

.home-featured {
  background: var(--color-paper-white);
  padding: var(--spacing-64) 0;
}

.section-heading {
  margin: 0 0 var(--spacing-32) 0;
  font-family: var(--font-exposure-style-serif-exposure-10);
  font-style: italic;
  font-weight: var(--font-weight-regular);
  font-size: var(--text-heading-lg);
  line-height: 1.10;
  letter-spacing: -0.025em;
  color: var(--color-carbon-ink);
}

.home-manifesto {
  background: var(--color-obsidian);
  color: var(--color-paper-white);
  padding: var(--spacing-64) 0;
  text-align: center;
}

.manifesto-text {
  margin: 0;
  font-family: var(--font-exposure-style-serif-exposure-10);
  font-style: italic;
  font-weight: var(--font-weight-regular);
  font-size: var(--text-heading-lg);
  line-height: 1.10;
  letter-spacing: -0.025em;
  color: var(--color-paper-white);
}

.hero-btn {
  display: inline-block;
  margin-top: var(--spacing-16);
  background: var(--color-paper-white);
  color: var(--color-carbon-ink);
  border-radius: var(--radius-buttons);
  padding: 12px 20px;
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 16px;
  letter-spacing: 0.057em;
  text-transform: uppercase;
  text-decoration: none;
  transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
}

.hero-btn:hover {
  background-color: var(--color-fog);
}

.hero-btn:active {
  background-color: var(--color-ash-border);
  transform: scale(0.98);
}

.hero-btn:focus-visible {
  outline: 2px solid var(--color-paper-white);
  outline-offset: 2px;
}

.manifesto-btn {
  display: inline-block;
  margin-top: var(--spacing-20);
  background: transparent;
  border: 1px solid var(--color-paper-white);
  color: var(--color-paper-white);
  border-radius: var(--radius-buttons);
  padding: 12px 20px;
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 16px;
  letter-spacing: 0.057em;
  text-transform: uppercase;
  text-decoration: none;
  transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
}

.manifesto-btn:hover {
  color: var(--color-mist);
  border-color: var(--color-mist);
}

.manifesto-btn:active {
  background-color: var(--color-mist);
  color: var(--color-paper-white);
  border-color: var(--color-paper-white);
  transform: scale(0.98);
}

.manifesto-btn:focus-visible {
  outline: 2px solid var(--color-paper-white);
  outline-offset: 2px;
}
</style>
