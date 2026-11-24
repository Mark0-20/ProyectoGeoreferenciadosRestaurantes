import { ref } from "vue";

// Mensajes visibles de éxito y de error (los dibuja ToastHost.vue)
export const toasts = ref([]);
let nextId = 0;

export function dismissToast(id) {
  toasts.value = toasts.value.filter((item) => item.id !== id);
}

function notify(type, message) {
  const id = ++nextId;
  toasts.value.push({ id, type, message });
  setTimeout(() => dismissToast(id), type === "error" ? 6000 : 3500);
}

export const toast = {
  success: (message) => notify("success", message),
  error: (message) => notify("error", message)
};

export const errorText = (error) => error?.fullMessage || error?.message || "Ocurrió un error";
