import AsyncStorage from "@react-native-async-storage/async-storage";

// La URL por defecto de la API viene de la variable de entorno EXPO_PUBLIC_API_URL (archivo .env),
// nunca escrita en el código. Expo la inyecta al compilar.
// Además, desde la pantalla "Servidor" se puede cambiar sin recompilar (útil para probar el APK
// contra la API corriendo en el computador de la red local o contra la URL desplegada).
export const DEFAULT_API_URL = normalizeApiUrl(process.env.EXPO_PUBLIC_API_URL || "");

// Tiempo máximo de espera de cada petición antes de considerar que no hay conexión.
// Es largo a propósito: en el plan gratuito de Render la API "duerme" y tarda hasta un minuto en despertar.
export const REQUEST_TIMEOUT_MS = 60000;

const STORAGE_KEY = "balancefood_api_url";
let currentApiUrl = DEFAULT_API_URL;

// "192.168.1.20:3000" -> "http://192.168.1.20:3000/api/v1"
export function normalizeApiUrl(value) {
  let url = String(value || "")
    .trim()
    .replace(/\/+$/, "");
  if (!url) return "";
  if (!/^https?:\/\//i.test(url)) url = `http://${url}`;
  if (!/\/api\/v1$/.test(url)) url = `${url}/api/v1`;
  return url;
}

export function getApiUrl() {
  return currentApiUrl;
}

// Se llama al abrir la app: recupera la URL elegida por el usuario, si existe.
export async function loadApiUrl() {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    if (saved) currentApiUrl = saved;
  } catch {
    /* sin almacenamiento: se usa la URL por defecto */
  }
  return currentApiUrl;
}

export async function saveApiUrl(value) {
  const url = normalizeApiUrl(value);
  currentApiUrl = url || DEFAULT_API_URL;
  if (url) await AsyncStorage.setItem(STORAGE_KEY, url);
  else await AsyncStorage.removeItem(STORAGE_KEY);
  return currentApiUrl;
}
