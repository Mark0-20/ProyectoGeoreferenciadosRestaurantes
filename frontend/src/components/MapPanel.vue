<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { buildPlacePopup } from "../utils/placePopup";

const INITIAL_CENTER = [21.122, -101.68];
const INITIAL_ZOOM = 13;

const props = defineProps({
  places: { type: Array, default: () => [] },
  zones: { type: Array, default: () => [] },
  categories: { type: Array, default: () => [] },
  selectedPoint: { type: Object, default: null },
  drawing: { type: Boolean, default: false },
  vertices: { type: Array, default: () => [] },
  savePlace: { type: Function, required: true },
  removePlace: { type: Function, required: true }
});

const emit = defineEmits(["map-click", "point-change"]);

const mapElement = ref(null);

// Leaflet maneja su propio DOM: el mapa y las capas son variables normales (no reactivas)
let map = null;
let placesLayer = null;
let zonesLayer = null;
let selectionLayer = null;
let drawingLayer = null;
let legendBox = null;
let resizeObserver = null;
const markers = new Map();

const hint = computed(() => {
  if (props.drawing) {
    return `Dibujando zona: haz clic para agregar vértices (${props.vertices.length})`;
  }
  if (props.selectedPoint) {
    return `Ubicación seleccionada: ${props.selectedPoint.lat}, ${props.selectedPoint.lng}`;
  }
  return "Haz clic en el mapa para elegir la ubicación de un restaurante";
});

// GeoJSON guarda [longitud, latitud]; Leaflet espera [latitud, longitud]
const toLatLng = ([lng, lat]) => [lat, lng];

function renderPlaces() {
  placesLayer.clearLayers();
  markers.clear();

  for (const place of props.places) {
    const marker = L.circleMarker(toLatLng(place.location.coordinates), {
      radius: 9,
      color: "#ffffff",
      weight: 2,
      fillColor: place.category?.color || "#667085",
      fillOpacity: 0.95
    });

    marker.bindTooltip(place.name, { direction: "top", offset: [0, -8] });
    // El popup se arma al abrirlo, así siempre empieza en modo "ver"
    marker.bindPopup(
      () => buildPlacePopup(place, props.categories, { onSave: props.savePlace, onDelete: props.removePlace }),
      { maxWidth: 300, minWidth: 250 }
    );

    marker.addTo(placesLayer);
    markers.set(place.id, marker);
  }
}

function renderZones() {
  zonesLayer.clearLayers();

  for (const zone of props.zones) {
    const ring = zone.area.coordinates[0].map(toLatLng);

    // interactive:false => los clics pasan al mapa y se puede registrar un restaurante dentro de la zona
    L.polygon(ring, {
      pane: "zones",
      color: zone.color,
      weight: 2,
      fillColor: zone.color,
      fillOpacity: 0.12,
      interactive: false
    }).addTo(zonesLayer);

    const label = document.createElement("span");
    label.textContent = zone.name;
    L.marker(L.latLngBounds(ring).getCenter(), {
      icon: L.divIcon({ className: "zone-label", html: label, iconSize: [0, 0] }),
      interactive: false,
      keyboard: false
    }).addTo(zonesLayer);
  }
}

function renderSelection() {
  selectionLayer.clearLayers();

  if (!props.selectedPoint) return;

  const marker = L.marker([props.selectedPoint.lat, props.selectedPoint.lng], {
    draggable: true,
    icon: L.divIcon({ className: "pin-icon", iconSize: [24, 24], iconAnchor: [12, 12] })
  });

  marker.bindTooltip("Arrastra para ajustar", { direction: "top", offset: [0, -12] });
  marker.on("dragend", (event) => {
    const position = event.target.getLatLng();
    emit("point-change", {
      lat: Number(position.lat.toFixed(6)),
      lng: Number(position.lng.toFixed(6))
    });
  });

  marker.addTo(selectionLayer);
}

function renderDrawing() {
  drawingLayer.clearLayers();

  const points = props.vertices;
  const style = { color: "#1f5c3a", weight: 2, dashArray: "6 6", interactive: false };

  if (points.length >= 3) {
    L.polygon(points, { ...style, fillOpacity: 0.12 }).addTo(drawingLayer);
  } else if (points.length === 2) {
    L.polyline(points, style).addTo(drawingLayer);
  }

  for (const point of points) {
    L.circleMarker(point, {
      radius: 5,
      color: "#ffffff",
      weight: 2,
      fillColor: "#1f5c3a",
      fillOpacity: 1,
      interactive: false
    }).addTo(drawingLayer);
  }
}

function renderLegend() {
  if (!legendBox) return;

  legendBox.replaceChildren();
  const title = document.createElement("h4");
  title.textContent = "Tipo de comida";
  legendBox.append(title);

  for (const category of props.categories) {
    const row = document.createElement("div");
    row.className = "legend-item";
    const dot = document.createElement("span");
    dot.className = "legend-color";
    dot.style.background = category.color;
    const text = document.createElement("span");
    text.textContent = category.name;
    row.append(dot, text);
    legendBox.append(row);
  }
}

function fitAll() {
  if (props.places.length === 0) {
    map.setView(INITIAL_CENTER, INITIAL_ZOOM);
    return;
  }

  const bounds = L.latLngBounds(props.places.map((place) => toLatLng(place.location.coordinates)));
  map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
}

function focusPlace(place) {
  const marker = markers.get(place.id);
  map.setView(toLatLng(place.location.coordinates), Math.max(map.getZoom(), 16));
  if (marker) marker.openPopup();
}

function focusZone(zone) {
  map.fitBounds(L.latLngBounds(zone.area.coordinates[0].map(toLatLng)), { padding: [40, 40] });
}

defineExpose({ fitAll, focusPlace, focusZone });

onMounted(() => {
  map = L.map(mapElement.value, { center: INITIAL_CENTER, zoom: INITIAL_ZOOM });

  const street = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);

  const humanitarian = L.tileLayer("https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap, estilo Humanitarian"
  });

  // Las zonas van debajo de los puntos
  map.createPane("zones").style.zIndex = 350;

  zonesLayer = L.layerGroup().addTo(map);
  placesLayer = L.layerGroup().addTo(map);
  selectionLayer = L.layerGroup().addTo(map);
  drawingLayer = L.layerGroup().addTo(map);

  L.control
    .layers({ "Mapa de calles": street, "Mapa humanitario": humanitarian }, { Restaurantes: placesLayer, Zonas: zonesLayer }, { collapsed: true })
    .addTo(map);
  L.control.scale({ imperial: false, position: "bottomright" }).addTo(map);

  const legend = L.control({ position: "bottomleft" });
  legend.onAdd = () => {
    legendBox = L.DomUtil.create("div", "map-legend");
    renderLegend();
    return legendBox;
  };
  legend.addTo(map);

  map.on("click", (event) => emit("map-click", { lat: event.latlng.lat, lng: event.latlng.lng }));

  // Si cambia el tamaño del contenedor, Leaflet necesita recalcular
  resizeObserver = new ResizeObserver(() => map.invalidateSize());
  resizeObserver.observe(mapElement.value);

  renderZones();
  renderPlaces();
  renderSelection();
  renderDrawing();
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  map?.remove();
  map = null;
});

watch(() => props.places, renderPlaces);
watch(() => props.zones, renderZones);
watch(() => props.categories, renderLegend);
watch(() => props.selectedPoint, renderSelection);
watch(() => props.vertices, renderDrawing, { deep: true });
watch(
  () => props.drawing,
  (value) => map?.getContainer().classList.toggle("is-drawing", value)
);
</script>

<template>
  <div class="map-wrapper">
    <div ref="mapElement" class="map"></div>
    <div class="coordinate-indicator">{{ hint }}</div>
  </div>
</template>
