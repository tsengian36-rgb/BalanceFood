// La URL de la API se define con la variable de entorno EXPO_PUBLIC_API_URL (archivo .env),
// nunca escrita en el código. Expo la inyecta al compilar el bundle.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || "").replace(/\/$/, "");

// Tiempo máximo de espera de cada petición antes de considerar que no hay conexión.
export const REQUEST_TIMEOUT_MS = 15000;
