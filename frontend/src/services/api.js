// Cliente HTTP: agrega el token de sesión y convierte los errores de la API en ApiError.
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000/api").replace(/\/+$/, "");
const TOKEN_KEY = "rr_token";

let unauthorizedHandler = null;

export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }

  // Mensaje + detalle de validación (si la API lo mandó)
  get fullMessage() {
    return Array.isArray(this.details) && this.details.length
      ? `${this.message}: ${this.details.join("; ")}`
      : this.message;
  }
}

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

// Se llama cuando la API responde 401 con una sesión que ya no sirve
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export async function request(path, { method = "GET", body, query } = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query || {})) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, value);
    }
  }
  const queryString = params.toString();

  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}${queryString ? `?${queryString}` : ""}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new ApiError("No se pudo conectar con el servidor");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new ApiError(
      data?.error?.message || "Ocurrió un error inesperado",
      response.status,
      data?.error?.details
    );

    const isAuthRoute = path.startsWith("/auth/login") || path.startsWith("/auth/register");
    if (response.status === 401 && !isAuthRoute && unauthorizedHandler) {
      unauthorizedHandler();
    }

    throw error;
  }

  return data;
}
