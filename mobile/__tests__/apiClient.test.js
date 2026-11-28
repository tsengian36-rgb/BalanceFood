import * as SecureStore from "expo-secure-store";
import { ApiError, request, setUnauthorizedHandler } from "../src/api/client";
import { tokenStorage } from "../src/auth/tokenStorage";
import { messageFor } from "../src/lib/errors";

function mockFetch(status, body) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

describe("cliente de la API", () => {
  beforeEach(() => {
    SecureStore.__reset();
    setUnauthorizedHandler(() => {});
  });

  it("usa la URL de la variable de entorno y envía el token guardado en SecureStore", async () => {
    await tokenStorage.set("jwt.de.prueba");
    mockFetch(200, [{ id: 1 }]);

    const data = await request("/restaurants", { params: { campus_id: 2, q: "" } });

    expect(data).toEqual([{ id: 1 }]);
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe("http://api.test/api/v1/restaurants?campus_id=2");
    expect(options.headers.Authorization).toBe("Bearer jwt.de.prueba");
  });

  it("ante un 401 borra el token y avisa a la sesión para volver al login", async () => {
    await tokenStorage.set("token-vencido");
    const onUnauthorized = jest.fn();
    setUnauthorizedHandler(onUnauthorized);
    mockFetch(401, { error: "Sesión inválida o expirada", code: "unauthorized" });

    await expect(request("/summary")).rejects.toMatchObject({ status: 401 });
    expect(await tokenStorage.get()).toBeNull();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it("un 403 se traduce en un mensaje claro, sin detalles técnicos", async () => {
    await tokenStorage.set("token");
    mockFetch(403, { error: "No tienes permisos para realizar esta acción", code: "forbidden" });

    const error = await request("/menu_items/9", { method: "DELETE" }).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(messageFor(error)).toBe("No tienes permisos para realizar esta acción.");
  });

  it("entrega los errores de validación (422) por campo", async () => {
    mockFetch(422, { error: "Revisa los datos ingresados", details: { amount: ["debe ser mayor que 0"] } });
    await expect(request("/expenses", { method: "POST", body: {} })).rejects.toMatchObject({
      status: 422,
      details: { amount: ["debe ser mayor que 0"] },
    });
  });

  it("si no hay red responde con status 0 (permite ofrecer Reintentar)", async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError("Network request failed"));
    const error = await request("/restaurants").catch((e) => e);
    expect(error.status).toBe(0);
    expect(messageFor(error)).toMatch(/conexión/);
  });
});
