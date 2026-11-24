<script setup>
import { onMounted, reactive, ref } from "vue";
import { request } from "../services/api";
import { toast, errorText } from "../stores/toast";

// CRUD genérico: se configura con "config" (endpoint, columnas y campos del formulario).
const props = defineProps({
  config: { type: Object, required: true }
});

const items = ref([]);
const loading = ref(false);
const saving = ref(false);
const editingId = ref(null);
const error = ref("");
const form = reactive({});
const selectOptions = reactive({}); // opciones de los selects que vienen de otra entidad

function emptyForm() {
  for (const key of Object.keys(form)) delete form[key];
  for (const field of props.config.fields) {
    form[field.key] = field.default ?? "";
  }
}

async function load() {
  loading.value = true;
  try {
    items.value = (await request(props.config.endpoint)).data;
  } catch (err) {
    toast.error(errorText(err));
  } finally {
    loading.value = false;
  }
}

async function loadOptions() {
  for (const field of props.config.fields) {
    if (field.optionsFrom) {
      try {
        const list = (await request(field.optionsFrom)).data;
        selectOptions[field.key] = list.map((item) => ({ value: item.id, label: item.name }));
      } catch (err) {
        toast.error(errorText(err));
      }
    }
  }
}

const optionsOf = (field) => field.options || selectOptions[field.key] || [];

function startEdit(item) {
  editingId.value = item.id;
  error.value = "";
  Object.assign(form, props.config.toForm(item));
}

function cancel() {
  editingId.value = null;
  error.value = "";
  emptyForm();
}

function buildPayload() {
  const payload = {};

  for (const field of props.config.fields) {
    // Algunos campos (como el restaurante de una reseña) no se pueden cambiar al editar
    if (editingId.value && field.lockOnEdit) continue;

    const value = form[field.key];
    if (value === "" || value === null || value === undefined) {
      if (field.required) return { error: `${field.label} es obligatorio` };
      continue;
    }
    payload[field.key] = field.type === "number" ? Number(value) : value;
  }

  return { payload };
}

async function save() {
  const { payload, error: validation } = buildPayload();
  error.value = validation || "";
  if (validation) return;

  saving.value = true;
  try {
    if (editingId.value) {
      await request(`${props.config.endpoint}/${editingId.value}`, { method: "PATCH", body: payload });
      toast.success(`${props.config.singular} actualizado correctamente`);
    } else {
      await request(props.config.endpoint, { method: "POST", body: payload });
      toast.success(`${props.config.singular} creado correctamente`);
    }
    cancel();
    await load();
  } catch (err) {
    error.value = errorText(err);
    toast.error(errorText(err));
  } finally {
    saving.value = false;
  }
}

async function remove(item) {
  if (!confirm(`¿Seguro que deseas eliminar este registro de ${props.config.title.toLowerCase()}?`)) return;

  try {
    await request(`${props.config.endpoint}/${item.id}`, { method: "DELETE" });
    toast.success(`${props.config.singular} eliminado correctamente`);
    if (editingId.value === item.id) cancel();
    await load();
  } catch (err) {
    toast.error(errorText(err));
  }
}

onMounted(() => {
  emptyForm();
  load();
  loadOptions();
});
</script>

<template>
  <div class="crud-layout">
    <section class="crud-form-card">
      <div class="section-title-row">
        <h2>{{ editingId ? `Editar ${config.singular.toLowerCase()}` : `Nuevo ${config.singular.toLowerCase()}` }}</h2>
        <span class="mode-badge" :class="{ editing: editingId }">{{ editingId ? "Editando" : "Creando" }}</span>
      </div>

      <form novalidate @submit.prevent="save">
        <div v-for="field in config.fields" :key="field.key" class="form-group">
          <label :for="`field-${field.key}`">{{ field.label }}</label>

          <select
            v-if="field.type === 'select'"
            :id="`field-${field.key}`"
            v-model="form[field.key]"
            :disabled="Boolean(editingId && field.lockOnEdit)"
          >
            <option value="">Selecciona</option>
            <option v-for="option in optionsOf(field)" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>

          <textarea
            v-else-if="field.type === 'textarea'"
            :id="`field-${field.key}`"
            v-model="form[field.key]"
            rows="3"
            :maxlength="field.maxlength"
          ></textarea>

          <input
            v-else
            :id="`field-${field.key}`"
            v-model="form[field.key]"
            :type="field.type"
            :min="field.min"
            :max="field.max"
            :step="field.step"
            :maxlength="field.maxlength"
            :class="{ 'color-input': field.type === 'color' }"
          />
        </div>

        <div v-if="error" class="form-message error" role="alert">{{ error }}</div>

        <div class="form-actions">
          <button type="submit" class="button button-primary" :disabled="saving">
            {{ saving ? "Guardando..." : editingId ? "Guardar cambios" : "Crear" }}
          </button>
          <button v-if="editingId" type="button" class="button button-secondary" @click="cancel">Cancelar</button>
        </div>
      </form>
    </section>

    <section class="crud-list-card">
      <div class="section-title-row">
        <h2>{{ config.title }}</h2>
        <span class="results-counter">{{ items.length }}</span>
      </div>

      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th v-for="column in config.columns" :key="column.label">{{ column.label }}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in items" :key="item.id">
              <td v-for="column in config.columns" :key="column.label" :class="{ 'cell-wide': column.wide }">
                <span v-if="column.color" class="legend-color inline-color" :style="{ background: column.color(item) }"></span>
                {{ column.value(item) }}
              </td>
              <td class="cell-nowrap">
                <button type="button" class="button button-secondary button-small" @click="startEdit(item)">Editar</button>
                <button type="button" class="button button-danger button-small" @click="remove(item)">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>

        <p v-if="!loading && items.length === 0" class="empty-message">Todavía no hay registros. Crea el primero con el formulario.</p>
      </div>
    </section>
  </div>
</template>
