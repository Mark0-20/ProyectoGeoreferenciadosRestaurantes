<script setup>
import NavBar from "./components/NavBar.vue";
import ToastHost from "./components/ToastHost.vue";
import { isAuthenticated } from "./stores/auth";
</script>

<template>
  <div class="app-shell">
    <NavBar v-if="isAuthenticated" />
    <RouterView />
    <ToastHost />
  </div>
</template>
