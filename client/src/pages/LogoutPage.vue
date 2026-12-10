<script setup>
import { onMounted } from 'vue';
import { useUserStore } from '../stores/user';
import { useRouter } from 'vue-router';

const store = useUserStore();
const router = useRouter();

onMounted(() => {
  store.logout();
  router.push({ name: 'Login' });
});
</script>

<template>
  <h1>Logging out…</h1>
</template>
