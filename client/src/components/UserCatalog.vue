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
    error.value = err.message || 'Could not load products.';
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

    <div v-else-if="error" class="catalog-error">{{ error }}</div>

    <div v-else-if="products.length === 0" class="catalog-empty">
      No products right now.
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
}
</style>
