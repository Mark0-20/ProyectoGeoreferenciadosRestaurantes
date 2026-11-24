<script setup>
import { reactive, ref } from "vue";

const props = defineProps({
  categories: { type: Array, default: () => [] },
  point: { type: Object, default: null },
  busy: { type: Boolean, default: false }
});

const emit = defineEmits(["submit"]);

const form = reactive({ name: "", description: "", category: "", priceRange: "" });
const error = ref("");

function submit() {
  error.value = "";

  if (!form.name.trim() || !form.description.trim() || !form.category || !form.priceRange) {
    error.value = "Completa nombre, descripción, categoría y rango de precio";
    return;
  }
  if (!props.point) {
    error.value = "Haz clic en el mapa para elegir la ubicación del restaurante";
    return;
  }

  emit("submit", {
    name: form.name.trim(),
    description: form.description.trim(),
    category: form.category,
    priceRange: form.priceRange,
    latitude: props.point.lat,
    longitude: props.point.lng
  });
}

function reset() {
  Object.assign(form, { name: "", description: "", category: "", priceRange: "" });
  error.value = "";
}

defineExpose({ reset });
</script>

<template>
  <form novalidate @submit.prevent="submit">
    <div class="form-group">
      <label for="place-name">Nombre</label>
      <input id="place-name" v-model="form.name" type="text" maxlength="80" placeholder="Ej. Taquería La Esquina" />
    </div>

    <div class="form-group">
      <label for="place-description">Descripción</label>
      <textarea id="place-description" v-model="form.description" rows="3" maxlength="250" placeholder="¿Qué se come ahí y cómo es el lugar?"></textarea>
    </div>

    <div class="filters-grid">
      <div class="form-group">
        <label for="place-category">Tipo de comida</label>
        <select id="place-category" v-model="form.category">
          <option value="">Selecciona</option>
          <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
        </select>
      </div>

      <div class="form-group">
        <label for="place-price">Precio</label>
        <select id="place-price" v-model="form.priceRange">
          <option value="">Selecciona</option>
          <option value="$">$ Económico</option>
          <option value="$$">$$ Medio</option>
          <option value="$$$">$$$ Caro</option>
        </select>
      </div>
    </div>

    <div class="coordinates-grid">
      <div class="form-group">
        <label for="place-lat">Latitud</label>
        <input id="place-lat" :value="point ? point.lat : ''" type="text" readonly placeholder="Clic en el mapa" />
      </div>
      <div class="form-group">
        <label for="place-lng">Longitud</label>
        <input id="place-lng" :value="point ? point.lng : ''" type="text" readonly placeholder="Clic en el mapa" />
      </div>
    </div>

    <div v-if="error" class="form-message error" role="alert">{{ error }}</div>

    <button type="submit" class="button button-primary form-submit" :disabled="busy">
      {{ busy ? "Guardando..." : "Guardar restaurante" }}
    </button>
  </form>
</template>
