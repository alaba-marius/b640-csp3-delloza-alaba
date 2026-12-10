<script setup>
import { computed, ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../api';

const route = useRoute();
const router = useRouter();

const product = ref(null);
const loading = ref(true);
const notFound = ref(false);

async function fetchProduct() {
  loading.value = true;
  notFound.value = false;
  try {
    const { data } = await api.get(`/products/${route.params.productId}`);
    product.value = data;
  } catch (err) {
    notFound.value = err.response?.status === 404;
  } finally {
    loading.value = false;
  }
}

onMounted(fetchProduct);

const price = computed(() =>
  product.value ? `₱${Number(product.value.price).toLocaleString('en-PH')}` : ''
);
</script>

<template>
  <div class="product-details">
    <div v-if="loading" class="detail-loading">Loading product...</div>

    <div v-else-if="notFound" class="detail-not-found">
      <p>Product not found.</p>
      <router-link :to="{ name: 'Products' }" class="detail-back"
        >Back to products</router-link
      >
    </div>

    <div v-else-if="product" class="detail-content">
      <h1 class="detail-name">{{ product.name }}</h1>
      <p class="detail-description">{{ product.description }}</p>
      <p class="detail-price">{{ price }}</p>
      <router-link :to="{ name: 'Products' }" class="detail-back"
        >Back to products</router-link
      >
    </div>
  </div>
</template>

<style scoped>
.detail-loading,
.detail-not-found,
.detail-content {
  margin-top: var(--spacing-24);
}

.detail-name {
  font-size: var(--text-heading);
  margin-bottom: var(--spacing-8);
}

.detail-description {
  margin-bottom: var(--spacing-8);
  white-space: pre-wrap;
}

.detail-price {
  font-weight: var(--font-weight-bold);
  margin-bottom: var(--spacing-16);
}

.detail-back {
  display: inline-block;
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
}
</style>
