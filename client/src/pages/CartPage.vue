<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';
import api from '../api';
import { success, error } from '../notify';

const store = useUserStore();
const router = useRouter();

const items = ref([]);
const total = ref(0);
const loading = ref(true);
const err = ref(null);
const rowBusy = ref({});
const checkingOut = ref(false);
const hasUnavailable = computed(() => items.value.some((i) => i.productFailed));

const priceFormat = (p) => `₱${Number(p || 0).toLocaleString('en-PH')}`;

async function loadCart() {
  loading.value = true;
  err.value = null;
  try {
    const { data } = await api.get('/cart/get-cart');
    const fetched = (data.cart?.cartItems ?? []).map((i) => ({ ...i, product: null, productFailed: false, cartQty: i.quantity }));
    items.value = fetched;
    total.value = data.cart?.totalPrice ?? 0;
    await loadProductDetails();
  } catch (e) {
    if (e.response?.status === 404) {
      items.value = [];
      total.value = 0;
    } else {
      err.value = e.response?.data?.error || 'Could not load cart.';
    }
  } finally {
    loading.value = false;
  }
}

async function loadProductDetails() {
  await Promise.all(items.value.map(async (item) => {
    try {
      const { data } = await api.get(`/products/${item.productId}`);
      item.product = data;
      item.productFailed = data.isActive !== true;
    } catch (e) {
      item.product = null;
      item.productFailed = true;
    }
  }));
}

function mergeProductInfo(updated) {
  return updated.map((i) => {
    const existing = items.value.find((x) => x.productId === i.productId);
    return {
      ...i,
      product: existing?.product ?? null,
      productFailed: existing?.productFailed ?? false,
      cartQty: i.quantity,
    };
  });
}

async function updateQuantity(item, newQty) {
  if (newQty < 1 || newQty > 99) return false;
  rowBusy.value = { ...rowBusy.value, [item.productId]: true };
  try {
    const { data } = await api.patch('/cart/update-cart-quantity', {
      productId: item.productId,
      newQuantity: newQty,
    });
    const updated = (data.updatedCart?.cartItems ?? []).map((i) => ({ ...i, product: null, productFailed: false }));
    items.value = mergeProductInfo(updated);
    total.value = data.updatedCart?.totalPrice ?? 0;
    return true;
  } catch (e) {
    error(e.response?.data?.error || 'Update failed.');
    return false;
  } finally {
    const next = { ...rowBusy.value };
    delete next[item.productId];
    rowBusy.value = next;
  }
}

function clampQty(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 1;
  return Math.min(99, Math.max(1, Math.floor(n)));
}

async function onRowQuantityChange(item) {
  const clamped = clampQty(item.quantity);
  item.quantity = clamped;
  if (clamped === item.cartQty) return;
  const ok = await updateQuantity(item, clamped);
  if (!ok) item.quantity = item.cartQty;
}

async function removeItem(item) {
  rowBusy.value = { ...rowBusy.value, [item.productId]: true };
  try {
    const { data } = await api.patch(`/cart/${item.productId}/remove-from-cart`);
    const updated = (data.updatedCart?.cartItems ?? []).map((i) => ({ ...i, product: null, productFailed: false }));
    items.value = mergeProductInfo(updated);
    total.value = data.updatedCart?.totalPrice ?? 0;
    success('Item removed');
  } catch (e) {
    error(e.response?.data?.error || 'Remove failed.');
  } finally {
    const next = { ...rowBusy.value };
    delete next[item.productId];
    rowBusy.value = next;
  }
}

async function clearCart() {
  if (!window.confirm('Remove all items from your cart?')) return;
  try {
    await api.put('/cart/clear-cart');
    items.value = [];
    total.value = 0;
    success('Cart cleared');
  } catch (e) {
    error(e.response?.data?.error || 'Clear cart failed.');
  }
}

async function checkout() {
  if (checkingOut.value || items.value.length === 0) return;
  checkingOut.value = true;
  try {
    await api.post('/orders/checkout');
    try {
      await api.put('/cart/clear-cart');
      success('Order placed. Thank you!');
      router.push({ name: 'Home' });
    } catch (e) {
      error('Your order was placed, but we could not clear your cart. Please refresh.');
      router.push({ name: 'Home' });
    }
  } catch (e) {
    error(e.response?.data?.error || e.response?.data?.message || 'Could not complete checkout.');
  } finally {
    checkingOut.value = false;
  }
}

onMounted(loadCart);
</script>

<template>
  <div class="cart-page">
    <h1 class="cart-heading">Your Cart</h1>

    <div v-if="loading" class="cart-state cart-loading">Loading cart...</div>

    <div v-else-if="err" class="cart-state cart-error">
      {{ err }}
      <button type="button" class="retry-btn" @click="loadCart">Try again</button>
    </div>

    <div v-else-if="items.length === 0" class="cart-state cart-empty">
      <p>Your cart is empty.</p>
      <router-link :to="{ name: 'Products' }" class="browse-link">Browse products</router-link>
    </div>

    <div v-else>
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in items" :key="item.productId">
              <td>
                <div class="item-name">{{ item.product?.name || 'Unavailable product' }}{{ item.product && item.product.isActive === false ? ' (Unavailable)' : '' }}</div>
              </td>
              <td data-label="Price">{{ item.product ? priceFormat(item.product.price) : '—' }}</td>
              <td data-label="Quantity">
                <div class="qty-control">
                  <button
                    type="button"
                    class="qty-btn"
                    :disabled="item.quantity === 1 || rowBusy[item.productId]"
                    :aria-label="'Decrease quantity of ' + (item.product?.name || 'item')"
                    @click="updateQuantity(item, item.quantity - 1)"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    v-model.number="item.quantity"
                    min="1"
                    max="99"
                    class="qty-input"
                    :disabled="rowBusy[item.productId]"
                    :aria-label="'Quantity of ' + (item.product?.name || 'item')"
                    @change="onRowQuantityChange(item)"
                  />
                  <button
                    type="button"
                    class="qty-btn"
                    :disabled="item.quantity === 99 || rowBusy[item.productId]"
                    :aria-label="'Increase quantity of ' + (item.product?.name || 'item')"
                    @click="updateQuantity(item, item.quantity + 1)"
                  >
                    +
                  </button>
                </div>
              </td>
              <td data-label="Subtotal">{{ priceFormat(item.subtotal) }}</td>
              <td>
                <button type="button" class="remove-btn" :disabled="rowBusy[item.productId] || checkingOut" @click="removeItem(item)" :aria-label="'Remove ' + (item.product?.name || 'item') + ' from cart'">
                  Remove
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="cart-totals">
        <div class="totals-row">
          <span>Total</span>
          <span>{{ priceFormat(total) }}</span>
        </div>
        <div class="checkout-actions">
          <button type="button" class="clear-btn" :disabled="checkingOut" @click="clearCart">Clear Cart</button>
          <button type="button" class="checkout-btn" @click="checkout" :disabled="checkingOut || items.length === 0 || hasUnavailable">Checkout</button>
	          <p v-if="hasUnavailable" class="checkout-note">Remove unavailable items to check out.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Flat, no shadows, hairline borders per DESIGN.md. Copied from AdminDashboard/AdminOrders. */
.cart-page {
  padding: var(--spacing-24) 0 var(--spacing-40) 0;
}

.cart-heading {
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

.item-name {
  margin: 0;
  font-size: 14px;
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

.remove-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-8);
  padding: var(--spacing-12) var(--spacing-16);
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

.remove-btn:hover:not(:disabled) {
  background: var(--color-fog);
}

.remove-btn:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

.remove-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.cart-totals {
  display: flex;
  flex-wrap: wrap;
  min-width: 0;
  justify-content: space-between;
  align-items: center;
  margin-top: var(--spacing-24);
  gap: var(--spacing-16);
}

.totals-row {
  display: flex;
  align-items: center;
  gap: var(--spacing-12);
  font-family: var(--font-geist);
  font-weight: var(--font-weight-bold);
  font-size: 16px;
  color: var(--color-carbon-ink);
}

.checkout-actions {
  display: flex;
  flex-wrap: wrap;
  min-width: 0;
  gap: var(--spacing-8);
  align-items: center;
}

.clear-btn {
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
  background: transparent;
  border: 1px solid var(--color-ash-border);
  border-radius: var(--radius-buttons);
  cursor: pointer;
}

.clear-btn:hover {
  background: var(--color-fog);
}

.checkout-btn {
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
  border: none;
  border-radius: var(--radius-buttons);
  background: var(--color-carbon-ink);
  cursor: pointer;
}

.checkout-btn:hover:not(:disabled) {
  background: var(--color-obsidian);
}

.checkout-btn:active:not(:disabled) {
  transform: scale(0.98);
}

.checkout-btn:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

.checkout-btn:disabled {
  color: var(--color-carbon-ink);
  background: var(--color-fog);
  opacity: 0.6;
  cursor: not-allowed;
}

.checkout-note {
  max-width: 320px;
  margin: var(--spacing-8) 0 0 0;
  font-size: 14px;
  color: var(--color-graphite);
  overflow-wrap: break-word;
  white-space: normal;
}

/* Phone: stack table rows into cards, no horizontal scroll. */
@media (max-width: 768px) {
  .table thead {
    display: none;
  }

  .table tbody tr {
    display: block;
    margin-bottom: var(--spacing-16);
    border: 1px solid var(--color-ash-border);
    border-radius: var(--radius-md);
  }

  .table tbody td {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--spacing-12) var(--spacing-16);
    border-bottom: none;
  }

  .table tbody td:last-child {
    border-bottom: none;
  }

  .table tbody td[data-label]::before {
    content: attr(data-label);
    display: block;
    font-family: var(--font-bryant-style-condensed-sans-bryant);
    font-weight: var(--font-weight-bold);
    font-size: 12px;
    letter-spacing: 0.038em;
    text-transform: uppercase;
    color: var(--color-graphite);
    margin-bottom: var(--spacing-4);
  }
}
</style>