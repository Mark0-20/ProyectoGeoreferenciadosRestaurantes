<script setup>
import { reactive, ref, watch } from "vue";
import { request } from "../services/api";
import { toast, errorText } from "../stores/toast";

const props = defineProps({
  zones: { type: Array, default: () => [] },
  drawing: { type: Boolean, default: false },
  vertexCount: { type: Number, default: 0 },
  busy: { type: Boolean, default: false }
});

const emit = defineEmits(["start", "cancel", "undo", "save", "remove", "focus"]);

const name = ref("");
const color = ref("#1f5c3a");
const error = ref("");
// Restaurantes dentro de cada zona (se piden a GET /zones/:id/places)
const inside = reactive({});

// Si cambia la lista de zonas, los conteos guardados ya pueden estar viejos
watch(() => props.zones, () => Object.keys(inside).forEach((key) => delete inside[key]));

function save() {
  error.value = "";
  if (props.vertexCount < 3) {
    error.value = "Marca al menos 3 vértices en el mapa";
    return;
  }
  if (!name.value.trim()) {
    error.value = "Ponle un nombre a la zona";
    return;
  }
  emit("save", { name: name.value.trim(), color: color.value });
}

function cancel() {
  name.value = "";
  error.value = "";
  emit("cancel");
}

// Se llama desde el padre cuando la zona se guardó bien
function reset() {
  name.value = "";
  error.value = "";
}

async function toggleInside(zone) {
  if (inside[zone.id]) {
    delete inside[zone.id];
    return;
  }
  try {
    inside[zone.id] = (await request(`/zones/${zone.id}/places`)).data;
  } catch (err) {
    toast.error(errorText(err));
  }
}

function confirmRemove(zone) {
  if (confirm(`¿Eliminar la zona "${zone.name}"?`)) emit("remove", zone);
}

defineExpose({ reset });
</script>

<template>
  <div>
    <template v-if="!drawing">
      <p class="section-help">Dibuja un polígono sobre el mapa para marcar una zona, por ejemplo "Zona Centro".</p>
      <button type="button" class="button button-secondary form-submit" @click="emit('start')">Dibujar zona</button>
    </template>

    <template v-else>
      <p class="section-help">
        Haz clic en el mapa para agregar vértices. Llevas <strong>{{ vertexCount }}</strong> (mínimo 3).
      </p>

      <div class="filters-grid">
        <div class="form-group">
          <label for="zone-name">Nombre de la zona</label>
          <input id="zone-name" v-model="name" type="text" maxlength="60" />
        </div>
        <div class="form-group">
          <label for="zone-color">Color</label>
          <input id="zone-color" v-model="color" type="color" class="color-input" />
        </div>
      </div>

      <div v-if="error" class="form-message error" role="alert">{{ error }}</div>

      <div class="form-actions">
        <button type="button" class="button button-primary" :disabled="busy" @click="save">
          {{ busy ? "Guardando..." : "Guardar zona" }}
        </button>
        <button type="button" class="button button-secondary" :disabled="vertexCount === 0" @click="emit('undo')">Deshacer punto</button>
        <button type="button" class="button button-secondary" @click="cancel">Cancelar</button>
      </div>
    </template>

    <ul v-if="zones.length" class="zone-list">
      <li v-for="zone in zones" :key="zone.id" class="zone-item" :style="{ '--zone-color': zone.color }">
        <div class="zone-item-header">
          <strong>{{ zone.name }}</strong>
          <div class="zone-item-actions">
            <button type="button" class="button button-secondary button-small" @click="emit('focus', zone)">Ver</button>
            <button type="button" class="button button-secondary button-small" @click="toggleInside(zone)">
              {{ inside[zone.id] ? "Ocultar" : "Restaurantes" }}
            </button>
            <button type="button" class="button button-danger button-small" @click="confirmRemove(zone)">Eliminar</button>
          </div>
        </div>
        <p v-if="inside[zone.id]" class="zone-inside">
          <template v-if="inside[zone.id].length">
            {{ inside[zone.id].length }} dentro: {{ inside[zone.id].map((item) => item.name).join(", ") }}
          </template>
          <template v-else>Todavía no hay restaurantes dentro de esta zona.</template>
        </p>
      </li>
    </ul>
    <p v-else-if="!drawing" class="empty-message">Aún no hay zonas dibujadas.</p>
  </div>
</template>
