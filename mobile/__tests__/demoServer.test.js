import AsyncStorage from "@react-native-async-storage/async-storage";
import { request } from "../src/api/client";
import { normalizeApiUrl, DEMO_API_URL } from "../src/config";
import { createDemoServer } from "../src/demo/demoServer";

// Modo demo: el servidor simulado aplica las mismas reglas que la API Rails.
describe("modo demo (servidor simulado en el teléfono)", () => {
  const today = new Date(2026, 11, 9); // miércoles 9 de diciembre de 2026
  let demo;
  const login = async (email) => (await demo.handle({ method: "POST", path: "/auth/login", body: { email, password: "Password123" } })).data.token;

  beforeEach(async () => {
    await AsyncStorage.clear();
    demo = createDemoServer({ storage: AsyncStorage, now: () => today });
  });

  it("se activa escribiendo «demo» como servidor", () => {
    expect(normalizeApiUrl("demo")).toBe(DEMO_API_URL);
    expect(normalizeApiUrl(" Demo ")).toBe(DEMO_API_URL);
  });

  it("puede compilarse con el modo demo por defecto (EXPO_PUBLIC_API_URL=demo)", () => {
    const previous = process.env.EXPO_PUBLIC_API_URL;
    process.env.EXPO_PUBLIC_API_URL = "demo";
    try {
      jest.isolateModules(() => {
        expect(require("../src/config").DEFAULT_API_URL).toBe(DEMO_API_URL);
      });
    } finally {
      process.env.EXPO_PUBLIC_API_URL = previous;
    }
  });

  it("inicia sesión con las cuentas de prueba y rechaza credenciales malas (401)", async () => {
    expect(await login("estudiante@balancefood.cl")).toMatch(/^demo\./);
    const bad = await demo.handle({ method: "POST", path: "/auth/login", body: { email: "estudiante@balancefood.cl", password: "x" } });
    expect(bad).toMatchObject({ status: 401, data: { code: "invalid_credentials" } });
  });

  it("aplica los permisos por rol: 401 sin sesión y 403 a un estudiante en administración", async () => {
    expect((await demo.handle({ path: "/summary" })).status).toBe(401);
    const token = await login("estudiante@balancefood.cl");
    expect((await demo.handle({ path: "/admin/users", token })).status).toBe(403);
    expect((await demo.handle({ path: "/restaurants/mine", token })).status).toBe(403);
  });

  it("un comercio edita su carta pero no la de un local ajeno", async () => {
    const token = await login("comercio@balancefood.cl");
    const own = await demo.handle({ method: "PATCH", path: "/menu_items/1", token, body: { menu_item: { price: 3300 } } });
    expect(own).toMatchObject({ status: 200, data: { price: 3300 } });
    const foreign = await demo.handle({ method: "PATCH", path: "/menu_items/5", token, body: { menu_item: { price: 1 } } });
    expect(foreign.status).toBe(403);
  });

  it("valida los gastos (422 por campo) y descuenta el saldo al registrarlos", async () => {
    const token = await login("estudiante@balancefood.cl");
    const before = (await demo.handle({ path: "/summary", token })).data;
    const invalid = await demo.handle({ method: "POST", path: "/expenses", token, body: { expense: { description: "", amount: 0, spent_on: "2099-01-01" } } });
    expect(invalid.status).toBe(422);
    expect(Object.keys(invalid.data.details)).toEqual(expect.arrayContaining(["description", "amount", "spent_on"]));

    const created = await demo.handle({ method: "POST", path: "/expenses", token, body: { expense: { menu_item_id: 1, spent_on: "2026-12-09" } } });
    expect(created).toMatchObject({ status: 201, data: { amount: 3200, restaurant_name: "Casino Don Lucho" } });
    const after = (await demo.handle({ path: "/summary", token })).data;
    expect(after.balance).toBe(before.balance - 3200);
    expect(after.remaining_business_days).toBe(17);
  });

  it("ordena los locales por cercanía cuando recibe coordenadas", async () => {
    const { data } = await demo.handle({ path: "/restaurants", params: { lat: -33.4665, lng: -70.5982 } });
    expect(data[0].name).toBe("Casino Don Lucho");
    expect(data.map((r) => r.distance_km)).toEqual([...data.map((r) => r.distance_km)].sort((a, b) => a - b));
  });

  it("el cliente HTTP usa el servidor simulado cuando la dirección es la del modo demo", async () => {
    const campuses = await request("/campuses", { baseUrl: DEMO_API_URL });
    expect(campuses.map((c) => c.name)).toEqual(["Campus Macul", "Casa Central"]);
  });
});
