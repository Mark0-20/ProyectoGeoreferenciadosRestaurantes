<script setup>
import { reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { login, register } from "../stores/auth";
import { toast, errorText } from "../stores/toast";

const route = useRoute();
const router = useRouter();

const mode = ref("login"); // "login" | "register"
const busy = ref(false);
const error = ref("");
const form = reactive({ name: "", email: "", password: "", confirm: "" });

function switchMode(next) {
  mode.value = next;
  error.value = "";
}

function fillDemo() {
  form.email = "demo@restaurantes.com";
  form.password = "Demo1234";
  error.value = "";
}

function validate() {
  if (!form.email.trim() || !form.password) return "Escribe tu correo y tu contraseña";
  if (mode.value === "register") {
    if (!form.name.trim()) return "Escribe tu nombre";
    if (form.password.length < 6) return "La contraseña debe tener al menos 6 caracteres";
    if (form.password !== form.confirm) return "Las contraseñas no coinciden";
  }
  return "";
}

async function submit() {
  error.value = validate();
  if (error.value) return;

  busy.value = true;
  try {
    if (mode.value === "login") {
      await login(form.email.trim(), form.password);
      toast.success("Sesión iniciada correctamente");
    } else {
      await register(form.name.trim(), form.email.trim(), form.password);
      toast.success("Cuenta creada, ya puedes empezar");
    }
    router.push(route.query.redirect || { name: "map" });
  } catch (err) {
    error.value = errorText(err);
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-card">
      <h1>Dónde comer en León</h1>
      <p class="auth-subtitle">Registra restaurantes en el mapa, califícalos y encuentra dónde comer cerca.</p>

      <div class="auth-tabs" role="tablist">
        <button type="button" role="tab" :aria-selected="mode === 'login'" :class="{ active: mode === 'login' }" @click="switchMode('login')">
          Iniciar sesión
        </button>
        <button type="button" role="tab" :aria-selected="mode === 'register'" :class="{ active: mode === 'register' }" @click="switchMode('register')">
          Crear cuenta
        </button>
      </div>

      <form novalidate @submit.prevent="submit">
        <div v-if="mode === 'register'" class="form-group">
          <label for="name">Nombre</label>
          <input id="name" v-model="form.name" type="text" maxlength="60" autocomplete="name" />
        </div>

        <div class="form-group">
          <label for="email">Correo</label>
          <input id="email" v-model="form.email" type="email" autocomplete="email" />
        </div>

        <div class="form-group">
          <label for="password">Contraseña</label>
          <input id="password" v-model="form.password" type="password" :autocomplete="mode === 'login' ? 'current-password' : 'new-password'" />
        </div>

        <div v-if="mode === 'register'" class="form-group">
          <label for="confirm">Repite la contraseña</label>
          <input id="confirm" v-model="form.confirm" type="password" autocomplete="new-password" />
        </div>

        <div v-if="error" class="form-message error" role="alert">{{ error }}</div>

        <button type="submit" class="button button-primary auth-submit" :disabled="busy">
          {{ busy ? "Un momento..." : mode === "login" ? "Iniciar sesión" : "Crear cuenta" }}
        </button>

        <button v-if="mode === 'login'" type="button" class="link-button" @click="fillDemo">
          Rellenar con el usuario de prueba
        </button>
      </form>
    </section>
  </main>
</template>
