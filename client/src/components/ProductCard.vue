<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

const props = defineProps(['product']);

const router = useRouter();

const imageFailed = ref(false);

const price = computed(() => `₱${Number(props.product.price).toLocaleString('en-PH')}`);
</script>

<template>
  <div class="card product-card h-100">
    <img
      v-if="product.image && !imageFailed"
      class="product-image"
      :src="product.image"
      :alt="product.name"
      loading="lazy"
      referrerpolicy="no-referrer"
      @error="imageFailed = true"
    />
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
  overflow: hidden;
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease;
}

.product-card:hover {
  transform: translateY(-2px);
  border-color: var(--color-slate);
}

.product-card .card-body {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-8);
  flex: 1;
}

.card-title {
  margin: 0;
  overflow-wrap: break-word;
  word-wrap: break-word;
  font-size: 18px;
  line-height: 1.3;
}

.product-image {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  display: block;
}

.product-description {
  margin: 0;
  overflow-wrap: break-word;
  word-wrap: break-word;
}

.product-description {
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
  padding: 14px var(--spacing-16);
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
  transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
}

.product-details-btn:hover {
  background-color: var(--color-fog);
}

.product-details-btn:active {
  background-color: var(--color-mist);
  border-color: var(--color-pewter);
  transform: scale(0.98);
}

.product-details-btn:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}
</style>
