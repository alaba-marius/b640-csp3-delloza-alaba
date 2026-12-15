<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';
import { success, error } from '../notify';
import ProductFormModal from './ProductFormModal.vue';
import AdminOrders from './AdminOrders.vue';

const products = ref([]);
const view = ref('products');
const loading = ref(true);
const err = ref(null);
const showModal = ref(false);
const editing = ref(null);
const rowBusy = ref({});

const priceFormat = (p) => `₱${Number(p).toLocaleString('en-PH')}`;

async function fetchProducts() {
  loading.value = true;
  err.value = null;
  try {
    const { data } = await api.get('/products/all');
    products.value = Array.isArray(data) ? data : [];
  } catch (e) {
    err.value = e.response?.data?.error || 'Could not load products.';
  } finally {
    loading.value = false;
  }
}

async function toggleStatus(product) {
  const id = product._id;
  rowBusy.value = { ...rowBusy.value, [id]: true };
  try {
    const url = product.isActive
      ? `/products/${id}/archive`
      : `/products/${id}/activate`;
    await api.patch(url);
    success(product.isActive ? 'Product disabled.' : 'Product activated.');
    await fetchProducts();
  } catch (e) {
    error(e.response?.data?.error || 'Something went wrong.');
  } finally {
    const next = { ...rowBusy.value };
    delete next[id];
    rowBusy.value = next;
  }
}

function openAdd() {
  editing.value = null;
  showModal.value = true;
}

function openUpdate(product) {
  editing.value = { ...product };
  showModal.value = true;
}

onMounted(fetchProducts);
</script>

<template>
  <div class="admin-dashboard">
    <div class="admin-header">
      <h1 class="admin-heading">Admin Dashboard</h1>
      <div class="btn-group">
        <button
          type="button"
          class="add-btn"
          @click="view = view === 'products' ? 'orders' : 'products'"
        >
          {{ view === 'products' ? 'Orders' : 'Products' }}
        </button>
        <button type="button" class="add-btn" @click="openAdd" v-if="view === 'products'">
          Add Product
        </button>
      </div>
    </div>

    <div v-if="loading" class="admin-state admin-loading">Loading products...</div>

    <div v-else-if="err" class="admin-state admin-error">
      {{ err }}
      <button type="button" class="retry-btn" @click="fetchProducts">Try again</button>
    </div>

    <div v-else-if="view === 'products'" class="table-responsive">
      <table class="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Price</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="products.length === 0">
            <td colspan="5">No products yet. Use Add Product to create the first one.</td>
          </tr>
          <tr
            v-for="product in products"
            :key="product._id"
            :class="{ muted: !product.isActive }"
          >
            <td>{{ product.name }}</td>
            <td><div class="description">{{ product.description }}</div></td>
            <td>{{ priceFormat(product.price) }}</td>
            <td>{{ product.isActive ? 'Active' : 'Disabled' }}</td>
            <td><div class="actions">
              <button
                type="button"
                class="action-btn"
                :disabled="rowBusy[product._id]"
                @click="openUpdate(product)"
              >
                Update
              </button>
              <button
                type="button"
                class="action-btn"
                :disabled="rowBusy[product._id]"
                @click="toggleStatus(product)"
              >
                {{ product.isActive ? 'Disable' : 'Activate' }}
              </button>
            </div></td>
          </tr>
        </tbody>
      </table>
    </div>

    <AdminOrders v-else />

    <ProductFormModal
      v-model:open="showModal"
      :product="editing"
      @saved="fetchProducts"
    />
  </div>
</template>

<style scoped>
/* Flat, no shadows, hairline borders per DESIGN.md. */
.admin-dashboard {
  padding: var(--spacing-24) 0 var(--spacing-40) 0;
}

.admin-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-16);
  margin-bottom: var(--spacing-24);
}

.btn-group {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-8);
  align-items: center;
}

.admin-heading {
  margin: 0;
  font-family: var(--font-exposure-style-serif-exposure-10);
  font-style: italic;
  font-weight: var(--font-weight-regular);
  font-size: var(--text-heading-lg);
  line-height: 1.10;
  letter-spacing: -0.025em;
  color: var(--color-carbon-ink);
}

.add-btn {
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
}

.add-btn:hover {
  background: var(--color-fog);
}

.add-btn:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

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

.description {
  max-width: 34ch;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.actions {
  display: flex;
  gap: var(--spacing-8);
}

.action-btn {
  display: inline-flex;
  align-items: center;
  padding: var(--spacing-12) var(--spacing-16);
  min-height: 44px;
  min-width: 44px;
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

.action-btn:hover {
  background: var(--color-fog);
}

.action-btn:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

tbody tr.muted {
  color: var(--color-graphite);
}

tbody tr.muted td {
  border-bottom-color: var(--color-mist);
}
</style>
