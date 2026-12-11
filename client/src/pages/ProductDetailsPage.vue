<script setup>
import { computed, ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../api';

const route = useRoute();
const router = useRouter();

const product = ref(null);
const loading = ref(true);
const notFound = ref(false);
const failed = ref(false);

async function fetchProduct() {
  loading.value = true;
  notFound.value = false;
  failed.value = false;
  try {
    const { data } = await api.get(`/products/${route.params.productId}`);
    product.value = data;
  } catch (err) {
    notFound.value = err.response?.status === 404;
    failed.value = !notFound.value;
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
    <div v-if="loading" class="detail-loading">Loading product.</div>

    <div v-else-if="notFound" class="detail-not-found">
      <p>We couldn't find that product.</p>
      <router-link :to="{ name: 'Products' }" class="detail-back">Back to products</router-link>
    </div>

    <div v-else-if="failed" class="detail-not-found">
      <p>We couldn't load that product. Please try again.</p>
      <router-link :to="{ name: 'Products' }" class="detail-back">Back to products</router-link>
    </div>

    <div v-else-if="product" class="detail-grid">
      <div class="detail-left">
        <p class="detail-eyebrow">Product</p>
        <h1 class="detail-name">{{ product.name }}</h1>
        <p class="detail-description">{{ product.description }}</p>
        <p class="detail-price">{{ price }}</p>
        <router-link :to="{ name: 'Products' }" class="detail-back">Back to products</router-link>
      </div>
      <div class="detail-right">
        <div class="placeholder-panel">
          <span class="placeholder-label">No image yet</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.product-details {
  margin-top: var(--spacing-24);
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-32);
  align-items: center;
}

@media (max-width: 768px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}

.detail-name {
  margin: 0 0 var(--spacing-8) 0;
  font-family: var(--font-geist);
  font-style: normal;
  font-size: clamp(28px, 5vw, 40px);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.01em;
  overflow-wrap: break-word;
  color: var(--color-carbon-ink);
}

.detail-eyebrow {
  margin: 0 0 var(--spacing-12) 0;
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 14px;
  letter-spacing: 0.038em;
  text-transform: uppercase;
  color: var(--color-graphite);
}

.detail-description {
  margin: 0 0 var(--spacing-16) 0;
  font-family: var(--font-geist);
  font-weight: var(--font-weight-regular);
  font-size: 16px;
  line-height: 1.5;
  white-space: pre-wrap;
  color: var(--color-carbon-ink);
}

.detail-right {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-16);
}

.placeholder-panel {
  border: 1px solid var(--color-ash-border);
  border-radius: var(--radius-images);
  min-height: 300px;
  width: 100%;
  background: var(--color-fog);
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder-label {
  margin: 0;
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: var(--text-caption);
  line-height: var(--leading-caption);
  letter-spacing: var(--tracking-caption);
  text-transform: uppercase;
  color: var(--color-graphite);
}

.detail-price {
  margin: 0 0 var(--spacing-20) 0;
  font-family: var(--font-geist);
  font-weight: var(--font-weight-bold);
  font-size: var(--text-heading-sm);
  line-height: 1.2;
  color: var(--color-carbon-ink);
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
  transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
}

.detail-back:hover {
  border-color: var(--color-carbon-ink);
}

.detail-back:active {
  background-color: var(--color-fog);
  transform: scale(0.98);
}
</style>
