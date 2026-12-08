import AsyncStorage from "@react-native-async-storage/async-storage";
import { DEFAULT_API_URL, getApiUrl, loadApiUrl, normalizeApiUrl, saveApiUrl } from "../src/config";

describe("dirección del servidor", () => {
  beforeEach(() => AsyncStorage.clear());

  it("normaliza lo que escribe el usuario", () => {
    expect(normalizeApiUrl("192.168.1.20:3000")).toBe("http://192.168.1.20:3000/api/v1");
    expect(normalizeApiUrl(" https://api.balancefood.cl/ ")).toBe("https://api.balancefood.cl/api/v1");
    expect(normalizeApiUrl("https://api.balancefood.cl/api/v1/")).toBe("https://api.balancefood.cl/api/v1");
    expect(normalizeApiUrl("")).toBe("");
  });

  it("usa https para dominios públicos y http para la red local", () => {
    expect(normalizeApiUrl("apisecondfood.frubilarz.cl")).toBe("https://apisecondfood.frubilarz.cl/api/v1");
    expect(normalizeApiUrl("apisecondfood.frubilarz.cl/api/v1")).toBe("https://apisecondfood.frubilarz.cl/api/v1");
    expect(normalizeApiUrl("localhost:3000")).toBe("http://localhost:3000/api/v1");
    expect(normalizeApiUrl("10.0.2.2:3000")).toBe("http://10.0.2.2:3000/api/v1");
    expect(normalizeApiUrl("mi-pc.local:3000")).toBe("http://mi-pc.local:3000/api/v1");
    expect(normalizeApiUrl("http://apisecondfood.frubilarz.cl")).toBe("http://apisecondfood.frubilarz.cl/api/v1");
  });

  it("por defecto usa la variable de entorno EXPO_PUBLIC_API_URL", () => {
    expect(DEFAULT_API_URL).toBe("http://api.test/api/v1");
    expect(getApiUrl()).toBe(DEFAULT_API_URL);
  });

  it("guarda la dirección elegida y la recupera al abrir la app", async () => {
    await saveApiUrl("10.0.0.5:3000");
    expect(getApiUrl()).toBe("http://10.0.0.5:3000/api/v1");
    expect(await AsyncStorage.getItem("balancefood_api_url")).toBe("http://10.0.0.5:3000/api/v1");
    expect(await loadApiUrl()).toBe("http://10.0.0.5:3000/api/v1");

    await saveApiUrl(""); // volver a la dirección por defecto
    expect(getApiUrl()).toBe(DEFAULT_API_URL);
  });
});
