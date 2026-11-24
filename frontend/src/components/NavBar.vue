<script setup>
import { useRouter } from "vue-router";
import { user, logout } from "../stores/auth";
import { toast } from "../stores/toast";

const router = useRouter();

function closeSession() {
  logout();
  toast.success("Sesión cerrada");
  router.push({ name: "login" });
}
</script>

<template>
  <header class="main-header">
    <div class="brand">
      <h1>Dónde comer en León</h1>
      <p>Rating de restaurantes sobre el mapa</p>
    </div>

    <nav class="main-nav">
      <RouterLink :to="{ name: 'map' }">Mapa y tabla</RouterLink>
      <RouterLink :to="{ name: 'catalog' }">Catálogo y reseñas</RouterLink>
    </nav>

    <div class="user-box">
      <span>{{ user?.name }}</span>
      <button type="button" class="button button-secondary button-small" @click="closeSession">
        Cerrar sesión
      </button>
    </div>
  </header>
</template>
