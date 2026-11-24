<script setup>
import { toasts, dismissToast } from "../stores/toast";
</script>

<template>
  <div class="toast-host" aria-live="polite">
    <div
      v-for="item in toasts"
      :key="item.id"
      class="toast"
      :class="item.type"
      role="status"
      @click="dismissToast(item.id)"
    >
      {{ item.message }}
    </div>
  </div>
</template>
