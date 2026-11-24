import { ref, reactive } from "vue";
import { request } from "../services/api";
import { toast, errorText } from "./toast";

// Estado compartido: el mapa y la tabla leen de aquí, así que se actualizan solos
// (sin recargar la página) cada vez que se crea, edita o elimina un restaurante.
export const places = ref([]);
export const loading = ref(false);
export const filters = reactive({ search: "", category: "all", price: "all" });

let lastRequest = 0;

// El filtrado lo hace el backend: GET /places?search=&category=&price=
export async function loadPlaces() {
  const current = ++lastRequest;
  loading.value = true;

  try {
    const response = await request("/places", {
      query: {
        search: filters.search.trim(),
        category: filters.category === "all" ? undefined : filters.category,
        price: filters.price === "all" ? undefined : filters.price
      }
    });

    // Si ya salió otra consulta más nueva, esta respuesta se descarta
    if (current === lastRequest) {
      places.value = response.data;
    }
  } catch (error) {
    toast.error(errorText(error));
  } finally {
    if (current === lastRequest) loading.value = false;
  }
}

async function mutate(action, successMessage) {
  try {
    await action();
    toast.success(successMessage);
    await loadPlaces();
    return true;
  } catch (error) {
    toast.error(errorText(error));
    return false;
  }
}

export const createPlace = (payload) =>
  mutate(() => request("/places", { method: "POST", body: payload }), "Restaurante registrado correctamente");

export const updatePlace = (id, payload) =>
  mutate(() => request(`/places/${id}`, { method: "PATCH", body: payload }), "Restaurante actualizado correctamente");

export const deletePlace = (id) =>
  mutate(() => request(`/places/${id}`, { method: "DELETE" }), "Restaurante eliminado correctamente");
