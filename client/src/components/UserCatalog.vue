<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';
import ProductCard from './ProductCard.vue';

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
    error.value = "We couldn't load the products. Please try again.";
  } finally {
    loading.value = false;
  }
}

onMounted(fetchProducts);
</script>

<template>
  <div class="user-catalog">
    <h1 class="catalog-heading">Our Products</h1>

    <div v-if="loading" class="catalog-loading">Loading products...</div>

    <div v-else-if="error" class="catalog-error">
      {{ error }}
      <button type="button" class="catalog-retry" @click="fetchProducts">Try again</button>
    </div>

    <div v-else-if="products.length === 0" class="catalog-empty">
      No products right now.
      <router-link to="/" class="catalog-home">Back to home</router-link>
    </div>

    <div
      v-else
      class="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4"
    >
      <div v-for="product in products" :key="product._id" class="col">
        <ProductCard :product="product" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.user-catalog {
  padding-top: var(--spacing-24);
}

.catalog-heading {
  margin: 0 0 var(--spacing-24) 0;
  font-family: var(--font-exposure-style-serif-exposure-10);
  font-style: italic;
  font-weight: var(--font-weight-regular);
  font-size: var(--text-heading-lg);
  line-height: 1.10;
  letter-spacing: -0.025em;
  color: var(--color-carbon-ink);
}

.catalog-loading,
.catalog-error,
.catalog-empty {
  margin-top: var(--spacing-24);
  color: var(--color-graphite);
}

.catalog-error {
  color: var(--color-ember-red);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--spacing-16);
}

.catalog-empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--spacing-16);
}

.catalog-retry,
.catalog-home {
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

.catalog-retry:focus-visible,
.catalog-home:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

.catalog-retry:hover,
.catalog-home:hover {
  border-color: var(--color-carbon-ink);
}
</style>
