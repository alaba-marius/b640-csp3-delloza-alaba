<script setup>
import { ref, reactive, watch, nextTick, computed } from 'vue';
import api from '../api';
import { success, error } from '../notify';

const props = defineProps({
  open: { type: Boolean, default: false },
  product: { type: Object, default: null },
});

const emit = defineEmits(['update:open', 'saved']);

const isAdd = computed(() => !props.product);
const title = computed(() => (isAdd.value ? 'Add Product' : 'Update Product'));
const submitLabel = computed(() => (isAdd.value ? 'Create' : 'Save Changes'));

const name = ref('');
const description = ref('');
const price = ref('');
const image = ref('');
const touched = reactive({ name: false, description: false, price: false, image: false });
const serverError = ref(null);
const saving = ref(false);
let returnEl = null;

const nameInputRef = ref(null);

const errors = computed(() => {
  const e = {};
  if (touched.name && !name.value.trim()) {
    e.name = 'Name is required.';
  }
  if (touched.description && !description.value.trim()) {
    e.description = 'Description is required.';
  }
  if (touched.price) {
    const p = Number(price.value);
    if (!String(price.value).trim() || Number.isNaN(p) || p <= 0) {
      e.price = 'Price must be greater than 0.';
    }
  }
  if (touched.image && image.value.trim() && !/^https?:\/\//i.test(image.value.trim())) {
    e.image = 'Image URL must start with http:// or https://.';
  }
  return e;
});

const isFormValid = computed(() => {
  return (
    Boolean(name.value.trim()) &&
    Boolean(description.value.trim()) &&
    Number(price.value) > 0 &&
    (!touched.image || !image.value.trim() || /^https?:\/\//i.test(image.value.trim()))
  );
});

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      returnEl = document.activeElement || null;
      if (props.product) {
        name.value = props.product.name;
        description.value = props.product.description;
        price.value = String(props.product.price ?? '');
        image.value = String(props.product.image ?? '');
      } else {
        name.value = '';
        description.value = '';
        price.value = '';
        image.value = '';
      }
      touched.name = false;
      touched.description = false;
      touched.price = false;
      touched.image = false;
      serverError.value = null;
      nextTick(() => {
        nameInputRef.value?.focus();
      });
    } else if (returnEl) {
      returnEl.focus();
      returnEl = null;
    }
  }
);

function onKeydown(e) {
  if (e.key === 'Escape') {
    emit('update:open', false);
  }
}

function onOverlayClick(e) {
  if (e.target === e.currentTarget) {
    emit('update:open', false);
  }
}

async function handleSubmit(e) {
  e.preventDefault();
  touched.name = true;
  touched.description = true;
  touched.price = true;
  touched.image = true;
  if (!isFormValid.value) {
    return;
  }
  saving.value = true;
  serverError.value = null;
  try {
    const payload = {
      name: name.value.trim(),
      description: description.value.trim(),
      price: Number(price.value),
      image: image.value.trim(),
    };
    if (isAdd.value) {
      await api.post('/products/', payload);
      success('Product created.');
    } else {
      await api.patch(`/products/${props.product._id}/update`, payload);
      success('Product updated.');
    }
    emit('saved');
    emit('update:open', false);
  } catch (e) {
    const msg = e.response?.data?.error || 'Something went wrong.';
    error(msg);
    serverError.value = msg;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <transition name="fade">
    <div
      v-if="open"
      class="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      @keydown="onKeydown"
      @click="onOverlayClick"
    >
      <div class="modal-panel">
        <div class="modal-header">
          <h2 id="admin-modal-title">{{ title }}</h2>
          <button
            type="button"
            class="modal-close"
            @click="emit('update:open', false)"
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="modal-form">
          <div class="field">
            <label for="admin-modal-name">Name</label>
            <input
              id="admin-modal-name"
              ref="nameInputRef"
              v-model="name"
              type="text"
              :class="{ invalid: touched.name && errors.name }"
              @blur="touched.name = true"
            />
            <p v-if="touched.name && errors.name" class="inline-error">
              {{ errors.name }}
            </p>
          </div>

          <div class="field">
            <label for="admin-modal-description">Description</label>
            <textarea
              id="admin-modal-description"
              v-model="description"
              rows="4"
              :class="{
                invalid: touched.description && errors.description,
              }"
              @blur="touched.description = true"
            ></textarea>
            <p
              v-if="touched.description && errors.description"
              class="inline-error"
            >
              {{ errors.description }}
            </p>
          </div>

          <div class="field">
            <label for="admin-modal-price">Price</label>
            <input
              id="admin-modal-price"
              v-model="price"
              type="number"
              min="0.01"
              step="0.01"
              :class="{ invalid: touched.price && errors.price }"
              @blur="touched.price = true"
            />
            <p v-if="touched.price && errors.price" class="inline-error">
              {{ errors.price }}
            </p>
          </div>

          <div class="field">
            <label for="admin-modal-image">Image URL</label>
            <input
              id="admin-modal-image"
              v-model="image"
              type="url"
              placeholder="https://..."
              autocomplete="off"
              :class="{ invalid: touched.image && errors.image }"
              @blur="touched.image = true"
            />
            <p v-if="touched.image && errors.image" class="inline-error">
              {{ errors.image }}
            </p>
          </div>

          <p v-if="serverError" class="server-error">{{ serverError }}</p>

          <div class="modal-actions">
            <button
              type="button"
              class="cancel-btn"
              @click="emit('update:open', false)"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="save-btn"
              :disabled="!isFormValid || saving"
            >
              {{ submitLabel }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </transition>
</template>

<style scoped>
/* Custom modal: fixed overlay, centered panel, no shadow, no Bootstrap JS. */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: var(--spacing-16);
  box-sizing: border-box;
}

.modal-panel {
  max-width: 480px;
  width: 100%;
  max-height: 85vh;
  overflow-y: auto;
  background: var(--color-paper-white);
  border: 1px solid var(--color-ash-border);
  border-radius: var(--radius-lg);
  padding: var(--spacing-24);
  box-shadow: none;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-20);
}

.modal-header h2 {
  margin: 0;
  font-family: var(--font-exposure-style-serif-exposure-10);
  font-style: italic;
  font-weight: var(--font-weight-regular);
  font-size: var(--text-heading-lg);
  line-height: 1.10;
  letter-spacing: -0.025em;
  color: var(--color-carbon-ink);
}

.modal-close {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  color: var(--color-carbon-ink);
  cursor: pointer;
  line-height: 1;
  padding: 0;
  background: none;
  border: none;
}

.modal-close:focus-visible {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

.field {
  margin-bottom: var(--spacing-16);
}

.field label {
  display: block;
  margin-bottom: var(--spacing-8);
  font-family: var(--font-bryant-style-condensed-sans-bryant);
  font-weight: var(--font-weight-bold);
  font-size: 14px;
  letter-spacing: 0.038em;
  text-transform: uppercase;
  color: var(--color-carbon-ink);
}

.field input,
.field textarea {
  width: 100%;
  padding: var(--spacing-12) var(--spacing-12);
  font-family: var(--font-geist);
  font-size: 14px;
  color: var(--color-carbon-ink);
  border: 1px solid var(--color-ash-border);
  border-radius: var(--radius-inputs);
  background: var(--color-paper-white);
}

.field textarea {
  resize: vertical;
  min-height: 88px;
  line-height: 1.5;
}

.field input:focus,
.field textarea:focus {
  border-color: var(--color-carbon-ink);
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: -2px;
}

.field input.invalid,
.field textarea.invalid {
  border-color: var(--color-ember-red);
}

.inline-error,
.server-error {
  margin: var(--spacing-4) 0 0 0;
  font-size: 14px;
  color: var(--color-ember-red);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--spacing-12);
  margin-top: var(--spacing-24);
}

.cancel-btn,
.save-btn {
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

.cancel-btn {
  padding: var(--spacing-12) var(--spacing-16);
}

.save-btn {
  padding: var(--spacing-12) var(--spacing-20);
}

.cancel-btn:hover {
  background: var(--color-fog);
}

.save-btn:hover:not(:disabled) {
  background: var(--color-fog);
}

.cancel-btn:focus-visible,
.save-btn:focus-visible:not(:disabled) {
  outline: 2px solid var(--color-carbon-ink);
  outline-offset: 2px;
}

.cancel-btn:disabled,
.save-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
