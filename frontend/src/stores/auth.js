import { ref, computed } from "vue";
import { request, getToken, setToken } from "../services/api";

const USER_KEY = "rr_user";

function readUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

const token = ref(getToken());
export const user = ref(readUser());
export const isAuthenticated = computed(() => Boolean(token.value && user.value));

function saveSession(session) {
  setToken(session.token);
  localStorage.setItem(USER_KEY, JSON.stringify(session.user));
  token.value = session.token;
  user.value = session.user;
}

export async function login(email, password) {
  saveSession(await request("/auth/login", { method: "POST", body: { email, password } }));
}

export async function register(name, email, password) {
  saveSession(await request("/auth/register", { method: "POST", body: { name, email, password } }));
}

export function logout() {
  setToken(null);
  localStorage.removeItem(USER_KEY);
  token.value = null;
  user.value = null;
}
