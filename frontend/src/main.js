import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import { setUnauthorizedHandler } from "./services/api";
import { logout } from "./stores/auth";
import { toast } from "./stores/toast";
import "./styles.css";

// Si la API dice que la sesión ya no sirve, se cierra y se manda al login
setUnauthorizedHandler(() => {
  logout();
  toast.error("Tu sesión expiró, inicia sesión de nuevo");
  router.push({ name: "login" });
});

createApp(App).use(router).mount("#app");
