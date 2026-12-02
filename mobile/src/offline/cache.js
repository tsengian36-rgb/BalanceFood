import AsyncStorage from "@react-native-async-storage/async-storage";

// Caché de lecturas para funcionar sin conexión: guarda la última respuesta exitosa de cada
// pantalla (resumen, locales, gastos) y la muestra si no hay red, indicando de cuándo es.
// Es solo una copia de lo que respondió la API: no se calcula nada en el teléfono.
const PREFIX = "balancefood_cache:";

export async function writeCache(key, data) {
  try {
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify({ savedAt: new Date().toISOString(), data }));
  } catch {
    /* sin espacio o sin almacenamiento: la app sigue funcionando en línea */
  }
}

export async function readCache(key) {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Al cerrar sesión se borran los datos de la cuenta guardados en el teléfono.
export async function clearCache() {
  try {
    const keys = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove(keys.filter((k) => k.startsWith(PREFIX)));
  } catch {
    /* nada que limpiar */
  }
}
