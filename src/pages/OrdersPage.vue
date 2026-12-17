<script setup>
import { ref, onMounted } from 'vue';
import { useUserStore } from '../stores/user';
import api from '../api';

const store = useUserStore();

const orders = ref([]);
const loading = ref(true);
const err = ref(null);
const openOrders = ref({});
const productNames = ref({});

const priceFormat = (p) => `₱${Number(p || 0).toLocaleString('en-PH')}`;
const dateFormat = (d) => new Date(d).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });

async function fetchProductNames(productIds) {
  const missing = [...new Set(productIds)].filter((id) => !(id in productNames.value));
  await Promise.all(
    missing.map(async (id) => {
      try {
        const { data } = await api.get(`/products/${id}`);
        productNames.value[id] = data?.name || 'Unavailable product';
      } catch (e) {
        productNames.value[id] = 'Unavailable product';
      }
    })
  );
}

async function loadOrders() {
  loading.value = true;
  err.value = null;
  try {
    const { data } = await api.get('/orders/my-orders');
    const fetched = (data?.orders ?? []).slice().sort(
      (a, b) => new Date(b.orderedOn) - new Date(a.orderedOn)
    );
    orders.value = fetched;
    const productIds = fetched.flatMap(
      (order) => (order.productsOrdered ?? []).map((item) => item.productId)
    );
    await fetchProductNames(productIds);
  } catch (e) {
    if (e.response?.status === 404) {
      orders.value = [];
    } else {
      err.value = e.response?.data?.message || 'Could not load orders.';
    }
  } finally {
    loading.value = false;
  }
}

function toggleOrder(orderId) {
  const next = { ...openOrders.value };
  next[orderId] = !next[orderId];
  openOrders.value = next;
}

onMounted(loadOrders);
</script>

<template>
  <div class="orders-page">
    <h1 class="orders-heading">Order History</h1>

    <div v-if="loading" class="cart-state cart-loading">Loading orders...</div>

    <div v-else-if="err" class="cart-state cart-error">
      {{ err }}
      <button type="button" class="retry-btn" @click="loadOrders">Try again</button>
    </div>

    <div v-else-if="orders.length === 0" class="cart-state cart-empty">
      <p>You have no orders yet.</p>
      <router-link :to="{ name: 'Products' }" class="browse-link">Browse products</router-link>
    </div>

    <div v-else class="orders-list">
      <div v-for="(order, index) in orders" :key="order._id" class="order-card">
        <button
          type="button"
          class="order-header"
          :aria-expanded="openOrders[order._id] ? 'true' : 'false'"
          @click="toggleOrder(order._id)"
        >
          Order #{{ orders.length - index }} - Purchased on {{ dateFormat(order.orderedOn) }} (Click for Details)
        </button>
        <div v-if="openOrders[order._id]" class="order-body">
          <div class="order-items-label">Items:</div>
          <ul class="order-items">
            <li v-for="(item, itemIndex) in (order.productsOrdered ?? [])" :key="itemIndex">
              {{ productNames[item.productId] ?? 'Unavailable product' }} - Quantity: {{ item.quantity }}
            </li>
          </ul>
          <div class="order-total">Total: {{ priceFormat(order.totalPrice) }}</div>
          <div class="order-status">Status: {{ order.status }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Copied state/retry look from CartPage.vue; flat, no shadows, hairline borders per DESIGN.md. */
.orders-page {
  padding: var(--spacing-24) 0 var(--spacing-40) 0;
}

.orders-heading {
  margin: 0 0 var(--spacing-24) 0;
  font-family: var(--font-exposure-style-serif-exposure-10);
  font-style: italic;
  font-weight: var(--font-weight-regular);
  font-size: var(--text-heading-lg);
  line-height: 1.10;
  letter-spacing: -0.025em;
  color: var(--color-carbon-ink);
}

.cart-state {
  margin-top: var(--spacing-24);
  color: var(--color-graphite);
}

.cart-error {
  color: var(--color-ember-red);
}

.retry-btn {
  margin-left: var(--spacing-8);
  padding: var(--spacing-8) var(--spacing-16);
  min-height: 44px;
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 14px;
  letter-spacing: 0.038em;
  text-transform: uppercase;
  color: var(--color-carbon-ink);
  border: 1px solid var(--color-ash-border);
  border-radius: var(--radius-buttons);
  background: var(--color-paper-white);
  cursor: pointer;
}

.retry-btn:hover {
  background: var(--color-fog);
}

.retry-btn:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

.cart-empty {
  margin-top: var(--spacing-24);
  text-align: center;
  color: var(--color-graphite);
}

.browse-link {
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
  color: var(--color-carbon-ink);
  border: 1px solid var(--color-ash-border);
  border-radius: var(--radius-buttons);
  background: var(--color-paper-white);
  cursor: pointer;
  text-decoration: none;
}

.browse-link:hover {
  background: var(--color-fog);
}

.browse-link:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-16);
}

.order-card {
  border: 1px solid var(--color-ash-border);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.order-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: var(--spacing-16);
  gap: var(--spacing-16);
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 14px;
  letter-spacing: 0.038em;
  text-transform: uppercase;
  color: var(--color-carbon-ink);
  background: var(--color-paper-white);
  border: none;
  border-radius: 0;
  cursor: pointer;
  text-align: left;
  min-height: 44px;
}

.order-header:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

.order-header:hover {
  background: var(--color-fog);
}

.order-body {
  padding: var(--spacing-16);
  border-top: 1px solid var(--color-ash-border);
}

.order-items-label {
  margin: 0 0 var(--spacing-8) 0;
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 12px;
  letter-spacing: 0.038em;
  text-transform: uppercase;
  color: var(--color-graphite);
}

.order-items {
  margin: 0 0 var(--spacing-12) 0;
  padding-left: 0;
  list-style: none;
  color: var(--color-carbon-ink);
}

.order-items li {
  margin-bottom: var(--spacing-4);
  font-size: 14px;
  overflow-wrap: break-word;
}

.order-total {
  margin: 0 0 var(--spacing-8) 0;
  font-size: 14px;
  font-weight: var(--font-weight-bold);
  color: var(--color-carbon-ink);
}

.order-status {
  margin: 0;
  font-size: 14px;
  color: var(--color-graphite);
}

@media (max-width: 768px) {
  .order-header {
    flex-wrap: wrap;
  }
}
</style>
