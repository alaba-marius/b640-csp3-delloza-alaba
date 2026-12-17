<script setup>
import { computed, ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';
import api from '../api';
import { success, error } from '../notify';

const route = useRoute();
const router = useRouter();
const store = useUserStore();

const product = ref(null);
const loading = ref(true);
const notFound = ref(false);
const failed = ref(false);
const imageFailed = ref(false);
const quantity = ref(1);
const adding = ref(false);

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

const canAddToCart = computed(() => store.id !== null && !store.isAdmin);

function clampQty(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 1;
  return Math.min(99, Math.max(1, Math.floor(n)));
}

async function addToCart() {
  if (adding.value) return;
  adding.value = true;
  try {
    let existingQty = 0;
    try {
      const { data } = await api.get('/cart/get-cart');
      const item = (data.cart?.cartItems ?? []).find((i) => i.productId === product.value._id);
      existingQty = item ? item.quantity : 0;
    } catch (e) {
      if (e.response?.status !== 404) throw e;
    }
    const chosen = clampQty(quantity.value);
    let qty = existingQty + chosen;
    const capped = qty > 99;
    if (capped) qty = 99;
    await api.post('/cart/add-to-cart', {
      productId: product.value._id,
      price: Number(product.value.price),
      quantity: Number(qty),
      subtotal: Number(Number(product.value.price) * qty),
    });
    success(capped ? 'Maximum of 99 per item' : 'Added to cart');
    quantity.value = 1;
  } catch (e) {
    error(e.response?.data?.error || 'Add to cart failed.');
  } finally {
    adding.value = false;
  }
}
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
      <div class="detail-actions">
        <button type="button" class="detail-try-again" @click="fetchProduct">Try again</button>
        <router-link :to="{ name: 'Products' }" class="detail-back">Back to products</router-link>
      </div>
    </div>

    <div v-else-if="product" class="detail-grid">
      <div class="detail-left">
        <p class="detail-eyebrow">Product</p>
        <h1 class="detail-name">{{ product.name }}</h1>
        <p class="detail-description">{{ product.description }}</p>
        <p class="detail-price">{{ price }}</p>

        <div v-if="canAddToCart" class="add-to-cart">
          <p class="add-to-cart-label">Quantity</p>
          <div class="add-row">
            <div class="qty-control">
              <button type="button" class="qty-btn" :disabled="quantity === 1" aria-label="Decrease quantity" @click="quantity--">−</button>
              <input type="number" v-model.number="quantity" min="1" max="99" class="qty-input" aria-label="Quantity" @change="quantity = clampQty(quantity)" @blur="quantity = clampQty(quantity)" />
              <button type="button" class="qty-btn" :disabled="quantity === 99" aria-label="Increase quantity" @click="quantity++">+</button>
            </div>
            <button type="button" class="btn-add" :disabled="adding" @click="addToCart">
              {{ adding ? 'Adding…' : 'Add to Cart' }}
            </button>
          </div>
        </div>

        <div v-else-if="!store.id" class="login-prompt">
          <router-link to="/login" class="login-link">Login to add to cart</router-link>
        </div>

        <router-link :to="{ name: 'Products' }" class="detail-back">Back to products</router-link>
      </div>
      <div class="detail-right">
        <img
          v-if="product.image && !imageFailed"
          class="detail-image"
          :src="product.image"
          :alt="product.name"
          loading="lazy"
          referrerpolicy="no-referrer"
          @error="imageFailed = true"
        />
        <div v-else class="placeholder-panel">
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

.detail-image {
  max-width: 100%;
  object-fit: contain;
  border: 1px solid var(--color-ash-border);
  border-radius: var(--radius-md);
  display: block;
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

.detail-back,
.detail-try-again {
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

.detail-actions {
  display: flex;
  gap: var(--spacing-12);
  flex-wrap: wrap;
  margin-top: var(--spacing-16);
}

.detail-back:focus-visible,
.detail-try-again:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

.detail-back:hover,
.detail-try-again:hover {
  border-color: var(--color-carbon-ink);
}

.detail-back:active,
.detail-try-again:active {
  background-color: var(--color-fog);
  transform: scale(0.98);
}

.add-to-cart {
  margin-top: var(--spacing-16);
  margin-bottom: var(--spacing-24);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--spacing-12);
}

.add-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-12);
}

.add-to-cart-label {
  margin: 0;
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 14px;
  letter-spacing: 0.038em;
  text-transform: uppercase;
  color: var(--color-graphite);
}

.qty-control {
  display: inline-flex;
  align-items: center;
  gap: 0;
  border: 1px solid var(--color-ash-border);
  border-radius: var(--radius-buttons);
}

.qty-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  background: var(--color-paper-white);
  color: var(--color-carbon-ink);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.qty-btn:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

.qty-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.qty-input {
  width: 56px;
  height: 44px;
  text-align: center;
  border: none;
  border-left: 1px solid var(--color-ash-border);
  border-right: 1px solid var(--color-ash-border);
  background: var(--color-paper-white);
  color: var(--color-carbon-ink);
  font-family: inherit;
  font-size: 14px;
}

.qty-input:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

.btn-add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-8);
  padding: var(--spacing-12) var(--spacing-20);
  min-height: 44px;
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 14px;
  letter-spacing: 0.038em;
  text-transform: uppercase;
  color: var(--color-paper-white);
  background: var(--color-carbon-ink);
  border: 1px solid var(--color-ash-border);
  border-radius: var(--radius-buttons);
  cursor: pointer;
}

.btn-add:hover:not(:disabled) {
  background: var(--color-obsidian);
}

.btn-add:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

.btn-add:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-prompt {
  margin-top: var(--spacing-16);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-8);
  color: var(--color-graphite);
}

.login-link {
  color: var(--color-carbon-ink);
  text-decoration: underline;
  font-size: 14px;
}
</style>
