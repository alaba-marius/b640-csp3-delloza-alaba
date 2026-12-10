<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';

const props = defineProps(['product']);

const router = useRouter();

const price = computed(() => `₱${Number(props.product.price).toLocaleString('en-PH')}`);
</script>

<template>
  <div class="card product-card h-100">
    <div class="card-body">
      <h5 class="card-title">{{ product.name }}</h5>
      <p class="card-text product-description">{{ product.description }}</p>
      <p class="card-text product-price">{{ price }}</p>
      <router-link
        :to="{ name: 'ProductDetails', params: { productId: product._id } }"
        class="product-details-btn"
      >
        Details
      </router-link>
    </div>
  </div>
</template>

<style scoped>
/* Flat card per DESIGN.md: no shadow, 8px radius, hairline border. */
.product-card {
  border: 1px solid var(--color-ash-border);
  border-radius: var(--radius-cards);
  box-shadow: none;
  background: var(--color-paper-white);
}

.product-card .card-body {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-8);
}

.product-description {
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-price {
  margin: 0;
  font-weight: var(--font-weight-bold);
}

.product-details-btn {
  display: inline-block;
  margin-top: auto;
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
  text-align: center;
}
</style>
