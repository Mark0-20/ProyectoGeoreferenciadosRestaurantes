import { ref } from "vue";
import { request } from "../services/api";
import { toast, errorText } from "./toast";

// Categorías y zonas compartidas entre vistas
export const categories = ref([]);
export const zones = ref([]);

export async function loadCategories() {
  try {
    categories.value = (await request("/categories")).data;
  } catch (error) {
    toast.error(errorText(error));
  }
}

export async function loadZones() {
  try {
    zones.value = (await request("/zones")).data;
  } catch (error) {
    toast.error(errorText(error));
  }
}

// vertices: [[longitud, latitud], ...]
export async function createZone(name, color, vertices) {
  try {
    await request("/zones", { method: "POST", body: { name, color, vertices } });
    toast.success(`Zona "${name}" guardada`);
    await loadZones();
    return true;
  } catch (error) {
    toast.error(errorText(error));
    return false;
  }
}

export async function deleteZone(zone) {
  try {
    await request(`/zones/${zone.id}`, { method: "DELETE" });
    toast.success(`Zona "${zone.name}" eliminada`);
    await loadZones();
    return true;
  } catch (error) {
    toast.error(errorText(error));
    return false;
  }
}
