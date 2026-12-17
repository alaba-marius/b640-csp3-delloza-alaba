<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../api';

const orders = ref([]);
const loading = ref(true);
const err = ref(null);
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

async function fetchOrders() {
  loading.value = true;
  err.value = null;
  try {
    const { data } = await api.get('/orders/all-orders');
    const fetched = (data?.orders ?? []).slice().sort(
      (a, b) => new Date(b.orderedOn) - new Date(a.orderedOn)
    );
    orders.value = fetched;
    const productIds = fetched.flatMap(
      (order) => (order.productsOrdered ?? []).map((item) => item.productId)
    );
    await fetchProductNames(productIds);
  } catch (e) {
    err.value = e.response?.data?.message || 'Could not load orders.';
  } finally {
    loading.value = false;
  }
}

const orderGroups = computed(() => {
  const groups = new Map();
  for (const order of orders.value) {
    const group = groups.get(order.userId) ?? [];
    group.push(order);
    groups.set(order.userId, group);
  }
  return [...groups.entries()];
});

onMounted(fetchOrders);
</script>

<template>
  <div v-if="loading" class="admin-state admin-loading">Loading orders...</div>

  <div v-else-if="err" class="admin-state admin-error">
    {{ err }}
    <button type="button" class="retry-btn" @click="fetchOrders">Try again</button>
  </div>

  <div v-else-if="orders.length === 0" class="admin-state">No orders yet.</div>

  <div v-else>
    <div v-for="([userId, userOrders]) in orderGroups" :key="userId" class="user-section">
      <h2 class="user-section-header">Orders for user: {{ userId }}</h2>
      <div v-for="order in userOrders" :key="order._id" class="order-card">
        <div class="order-date">Purchased on {{ dateFormat(order.orderedOn) }}</div>
        <div class="order-status">Status: {{ order.status }}</div>
        <div class="order-items">
          <div v-for="(item, itemIndex) in (order.productsOrdered ?? [])" :key="itemIndex">
            {{ productNames[item.productId] ?? 'Unavailable product' }} - Quantity: {{ item.quantity }}
          </div>
        </div>
        <div class="order-total">Total: {{ priceFormat(order.totalPrice) }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Copied state/retry look from AdminDashboard.vue; flat, no shadows, hairline borders per DESIGN.md. */
.admin-state {
  margin-top: var(--spacing-24);
  color: var(--color-graphite);
}

.admin-error {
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

.user-section {
  margin-top: var(--spacing-24);
}

.user-section-header {
  margin: 0 0 var(--spacing-12) 0;
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 14px;
  letter-spacing: 0.038em;
  text-transform: uppercase;
  color: var(--color-carbon-ink);
  overflow-wrap: anywhere;
}

.order-card {
  border: 1px solid var(--color-ash-border);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.order-date,
.order-status,
.order-total {
  margin: 0 0 var(--spacing-8) 0;
  padding: var(--spacing-12) var(--spacing-16);
  font-size: 14px;
  color: var(--color-carbon-ink);
  border-bottom: 1px solid var(--color-ash-border);
}

.order-date {
  font-weight: var(--font-weight-bold);
}

.order-total {
  border-bottom: none;
  font-weight: var(--font-weight-bold);
}

.order-items {
  margin: 0;
  padding: var(--spacing-12) var(--spacing-16);
  border-bottom: 1px solid var(--color-ash-border);
}

.order-items > div {
  margin-bottom: var(--spacing-4);
  font-size: 14px;
  color: var(--color-carbon-ink);
  overflow-wrap: break-word;
}

.order-items > div:last-child {
  margin-bottom: 0;
}
</style>
