import AsyncStorage from "@react-native-async-storage/async-storage";
import { createDemoServer } from "./demoServer";

// Modo demo: la app responde con un servidor simulado dentro del teléfono (mismos endpoints,
// roles y validaciones que la API Rails) sobre datos de ejemplo guardados en AsyncStorage.
// Se activa desde la pantalla "Servidor" o desde el login; sirve para mostrar la app sin internet
// o cuando la API publicada no está disponible.
let server;
export function demoServer() {
  server ||= createDemoServer({ storage: AsyncStorage, latencyMs: 150 });
  return server;
}

export const resetDemoData = () => demoServer().reset();
