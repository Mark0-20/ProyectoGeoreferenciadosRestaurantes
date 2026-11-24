import { createRouter, createWebHashHistory } from "vue-router";
import { isAuthenticated } from "../stores/auth";
import LoginView from "../views/LoginView.vue";
import MapView from "../views/MapView.vue";
import ManageView from "../views/ManageView.vue";

// Hash history (#/ruta): funciona en Vercel o Netlify sin configurar redirecciones
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/login", name: "login", component: LoginView },
    { path: "/", name: "map", component: MapView, meta: { requiresAuth: true } },
    { path: "/catalogo", name: "catalog", component: ManageView, meta: { requiresAuth: true } },
    { path: "/:pathMatch(.*)*", redirect: "/" }
  ]
});

// Sin sesión no se puede entrar a las vistas internas
router.beforeEach((to) => {
  if (to.meta.requiresAuth && !isAuthenticated.value) {
    return { name: "login", query: { redirect: to.fullPath } };
  }
  if (to.name === "login" && isAuthenticated.value) {
    return { name: "map" };
  }
});

export default router;
