import { getApiUrl, isDemoUrl, REQUEST_TIMEOUT_MS } from "../config";
import { demoServer } from "../demo/demoMode";
import { tokenStorage } from "../auth/tokenStorage";

// Error normalizado de la API: status 0 = sin conexión o servidor inalcanzable.
export class ApiError extends Error {
  constructor(message, status, { code, details } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// La sesión (AuthContext) registra aquí qué hacer cuando la API responde 401.
let unauthorizedHandler = () => {};
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

function buildUrl(baseUrl, path, params) {
  const query = Object.entries(params || {})
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");
  return `${baseUrl}${path}${query ? `?${query}` : ""}`;
}

export async function request(path, { method = "GET", body, params, baseUrl = getApiUrl() } = {}) {
  if (!baseUrl) {
    throw new ApiError("Configura la dirección del servidor para empezar.", 0, { code: "config" });
  }

  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = await tokenStorage.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  if (isDemoUrl(baseUrl)) {
    // Modo demo: responde el servidor simulado del teléfono, con las mismas reglas que la API.
    const result = await demoServer().handle({ method, path, params, body, token });
    response = { status: result.status, ok: result.status >= 200 && result.status < 300, json: async () => result.data };
  } else {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      response = await fetch(buildUrl(baseUrl, path, params), {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch {
      throw new ApiError("Sin conexión con el servidor", 0);
    } finally {
      clearTimeout(timer);
    }
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Token vencido o revocado: se borra y la app vuelve a la pantalla de inicio de sesión.
    if (response.status === 401 && token && path !== "/auth/login") {
      await tokenStorage.clear();
      unauthorizedHandler();
    }
    throw new ApiError(data?.error || "Ocurrió un error inesperado", response.status, {
      code: data?.code,
      details: data?.details,
    });
  }
  return data;
}

export const api = {
  get: (path, params) => request(path, { params }),
  post: (path, body) => request(path, { method: "POST", body }),
  patch: (path, body) => request(path, { method: "PATCH", body }),
  delete: (path) => request(path, { method: "DELETE" }),
};
