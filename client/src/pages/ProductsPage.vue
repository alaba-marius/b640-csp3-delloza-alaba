<script setup>
import { useUserStore } from '../stores/user';
import AdminDashboard from '../components/AdminDashboard.vue';
import UserCatalog from '../components/UserCatalog.vue';

const user = useUserStore();
</script>

<template>
  <AdminDashboard v-if="user.isAdmin" />
  <UserCatalog v-else />
</template>
