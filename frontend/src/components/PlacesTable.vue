<script setup>
import { ratingText } from "../utils/placePopup";

defineProps({
  places: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false }
});

defineEmits(["focus"]);

const formatDate = (value) =>
  new Date(value).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
</script>

<template>
  <section class="table-panel">
    <div class="section-title-row">
      <h2>Restaurantes registrados</h2>
      <span class="results-counter">{{ loading ? "Cargando..." : `${places.length} ${places.length === 1 ? "resultado" : "resultados"}` }}</span>
    </div>

    <div class="table-scroll">
      <table class="data-table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Tipo de comida</th>
            <th>Precio</th>
            <th>Calificación</th>
            <th>Latitud</th>
            <th>Longitud</th>
            <th>Registrado por</th>
            <th>Fecha</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="place in places" :key="place.id">
            <td class="cell-strong">{{ place.name }}</td>
            <td class="cell-wide">{{ place.description }}</td>
            <td>
              <span class="category-chip">
                <span class="legend-color" :style="{ background: place.category?.color }"></span>
                {{ place.category?.name }}
              </span>
            </td>
            <td>{{ place.priceRange }}</td>
            <td class="cell-nowrap">{{ ratingText(place) }}</td>
            <td class="coordinates-text">{{ place.location.coordinates[1] }}</td>
            <td class="coordinates-text">{{ place.location.coordinates[0] }}</td>
            <td>{{ place.createdBy?.name }}</td>
            <td class="cell-nowrap">{{ formatDate(place.createdAt) }}</td>
            <td>
              <button type="button" class="button button-secondary button-small" @click="$emit('focus', place)">Ver en mapa</button>
            </td>
          </tr>
        </tbody>
      </table>

      <p v-if="!loading && places.length === 0" class="empty-message">
        No hay restaurantes con esos filtros. Haz clic en el mapa para registrar el primero.
      </p>
    </div>
  </section>
</template>
