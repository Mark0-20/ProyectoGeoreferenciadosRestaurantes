<script setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import MapPanel from "../components/MapPanel.vue";
import PlaceForm from "../components/PlaceForm.vue";
import PlacesTable from "../components/PlacesTable.vue";
import ZonePanel from "../components/ZonePanel.vue";
import { places, filters, loading, loadPlaces, createPlace, updatePlace, deletePlace } from "../stores/places";
import { categories, zones, loadCategories, loadZones, createZone, deleteZone } from "../stores/catalog";

const mapPanel = ref(null);
const placeForm = ref(null);
const zonePanel = ref(null);

const selectedPoint = ref(null); // { lat, lng } elegido con clic en el mapa
const drawing = ref(false);
const vertices = ref([]); // [[lat, lng], ...] de la zona que se está dibujando
const savingPlace = ref(false);
const savingZone = ref(false);

const averageRating = computed(() => {
  const rated = places.value.filter((place) => place.avgRating !== null);
  if (rated.length === 0) return "—";
  return (rated.reduce((sum, place) => sum + place.avgRating, 0) / rated.length).toFixed(1);
});

const round = (value) => Number(value.toFixed(6));

function handleMapClick({ lat, lng }) {
  // Mientras se dibuja una zona, cada clic agrega un vértice
  if (drawing.value) {
    vertices.value.push([lat, lng]);
    return;
  }
  selectedPoint.value = { lat: round(lat), lng: round(lng) };
}

async function handleCreatePlace(payload) {
  savingPlace.value = true;
  const ok = await createPlace(payload);
  savingPlace.value = false;

  if (ok) {
    placeForm.value.reset();
    selectedPoint.value = null;
  }
}

// Estas dos funciones las usa el popup del mapa (editar y eliminar ahí mismo)
const handleUpdatePlace = (id, payload) => updatePlace(id, payload);
const handleDeletePlace = (id) => deletePlace(id);

function startDrawing() {
  drawing.value = true;
  vertices.value = [];
  selectedPoint.value = null;
}

function stopDrawing() {
  drawing.value = false;
  vertices.value = [];
}

async function handleSaveZone({ name, color }) {
  savingZone.value = true;
  // La API espera [longitud, latitud]; Leaflet trabaja con [latitud, longitud]
  const ok = await createZone(name, color, vertices.value.map(([lat, lng]) => [lng, lat]));
  savingZone.value = false;

  if (ok) {
    zonePanel.value.reset();
    stopDrawing();
  }
}

// El filtrado lo hace el backend; se espera un momento para no pedir en cada tecla
let timer = null;
watch(filters, () => {
  clearTimeout(timer);
  timer = setTimeout(loadPlaces, 250);
});

function clearFilters() {
  Object.assign(filters, { search: "", category: "all", price: "all" });
}

onMounted(async () => {
  await Promise.all([loadCategories(), loadZones(), loadPlaces()]);
  await nextTick();
  mapPanel.value?.fitAll();
});
</script>

<template>
  <main class="application-layout">
    <aside class="sidebar">
      <section class="panel-section">
        <h2>Resumen</h2>
        <div class="statistics-grid">
          <div class="statistics-card">
            <span class="statistics-label">Restaurantes</span>
            <strong>{{ places.length }}</strong>
          </div>
          <div class="statistics-card">
            <span class="statistics-label">Calificación media</span>
            <strong>{{ averageRating }}</strong>
          </div>
          <div class="statistics-card">
            <span class="statistics-label">Zonas</span>
            <strong>{{ zones.length }}</strong>
          </div>
        </div>
      </section>

      <section class="panel-section">
        <div class="section-title-row">
          <h2>Buscar y filtrar</h2>
          <button type="button" class="button button-secondary button-small" @click="clearFilters">Limpiar</button>
        </div>
        <p class="section-help">La búsqueda se hace en el servidor y se refleja en el mapa y en la tabla.</p>

        <div class="form-group">
          <label for="filter-search">Nombre</label>
          <input id="filter-search" v-model="filters.search" type="search" placeholder="Ej. taquería" />
        </div>

        <div class="filters-grid">
          <div class="form-group">
            <label for="filter-category">Tipo de comida</label>
            <select id="filter-category" v-model="filters.category">
              <option value="all">Todos</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
            </select>
          </div>
          <div class="form-group">
            <label for="filter-price">Precio</label>
            <select id="filter-price" v-model="filters.price">
              <option value="all">Todos</option>
              <option value="$">$</option>
              <option value="$$">$$</option>
              <option value="$$$">$$$</option>
            </select>
          </div>
        </div>
      </section>

      <section class="panel-section">
        <h2>Registrar restaurante</h2>
        <p class="section-help">Haz clic en el mapa para elegir la ubicación exacta; puedes arrastrar el pin para ajustarla.</p>
        <PlaceForm ref="placeForm" :categories="categories" :point="selectedPoint" :busy="savingPlace" @submit="handleCreatePlace" />
      </section>

      <section class="panel-section">
        <h2>Zonas</h2>
        <ZonePanel
          ref="zonePanel"
          :zones="zones"
          :drawing="drawing"
          :vertex-count="vertices.length"
          :busy="savingZone"
          @start="startDrawing"
          @cancel="stopDrawing"
          @undo="vertices.pop()"
          @save="handleSaveZone"
          @remove="deleteZone"
          @focus="mapPanel.focusZone($event)"
        />
      </section>
    </aside>

    <section class="map-column">
      <div class="map-area">
        <MapPanel
          ref="mapPanel"
          :places="places"
          :zones="zones"
          :categories="categories"
          :selected-point="selectedPoint"
          :drawing="drawing"
          :vertices="vertices"
          :save-place="handleUpdatePlace"
          :remove-place="handleDeletePlace"
          @map-click="handleMapClick"
          @point-change="selectedPoint = $event"
        />
      </div>

      <PlacesTable :places="places" :loading="loading" @focus="mapPanel.focusPlace($event)" />
    </section>
  </main>
</template>
