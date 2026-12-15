<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';

const orders = ref([]);
const loading = ref(true);
const err = ref(null);

const priceFormat = (p) => `₱${Number(p || 0).toLocaleString('en-PH')}`;

async function fetchOrders() {
  loading.value = true;
  err.value = null;
  try {
    const { data } = await api.get('/orders/all-orders');
    orders.value = (data?.orders ?? []).slice().sort(
      (a, b) => new Date(b.orderedOn) - new Date(a.orderedOn)
    );
  } catch (e) {
    err.value = e.response?.data?.message || 'Could not load orders.';
  } finally {
    loading.value = false;
  }
}

onMounted(fetchOrders);
</script>

<template>
  <div v-if="loading" class="admin-state admin-loading">Loading orders...</div>

  <div v-else-if="err" class="admin-state admin-error">
    {{ err }}
    <button type="button" class="retry-btn" @click="fetchOrders">Try again</button>
  </div>

  <div v-else class="table-responsive">
    <table class="table">
      <thead>
        <tr>
          <th>Order ID</th>
          <th>Customer</th>
          <th>Date</th>
          <th>Items</th>
          <th>Total</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="orders.length === 0">
          <td colspan="6">No orders yet.</td>
        </tr>
        <tr v-for="order in orders" :key="order._id">
          <td>{{ order._id.slice(-8) }}</td>
          <td>{{ order.userId.slice(-8) }}</td>
          <td>{{ new Date(order.orderedOn).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }) }}</td>
          <td>{{ (order.productsOrdered ?? []).reduce((sum, p) => sum + Number(p.quantity || 0), 0) }}</td>
          <td>{{ priceFormat(order.totalPrice) }}</td>
          <td>{{ order.status }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
/* Copied from AdminDashboard.vue to match the existing flat look. */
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

.table-responsive {
  overflow-x: auto;
  border: 1px solid var(--color-ash-border);
  border-radius: var(--radius-md);
}

.table {
  width: 100%;
  margin-bottom: 0;
  border-collapse: collapse;
}

.table thead th {
  text-align: left;
  padding: var(--spacing-12) var(--spacing-16);
  border-bottom: 1px solid var(--color-ash-border);
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 14px;
  letter-spacing: 0.038em;
  text-transform: uppercase;
  color: var(--color-carbon-ink);
  background: var(--color-paper-white);
}

.table td {
  padding: var(--spacing-12) var(--spacing-16);
  border-bottom: 1px solid var(--color-ash-border);
  vertical-align: middle;
  font-size: 14px;
  color: var(--color-carbon-ink);
}
</style>
