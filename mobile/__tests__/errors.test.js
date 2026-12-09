import { isRetryable, isUnreachable, messageFor } from "../src/lib/errors";

const err = (status, code) => ({ status, code, message: "" });

describe("mensajes de error", () => {
  it("distingue sin internet de servidor no disponible", () => {
    expect(messageFor(err(0))).toMatch(/conexión a internet/);
    expect(messageFor(err(502))).toMatch(/no está disponible/);
    expect(messageFor(err(503))).toMatch(/no está disponible/);
    expect(messageFor(err(500))).toMatch(/tuvo un problema/);
  });

  it("trata la API inalcanzable (sin internet o 502/503/504) como modo sin conexión", () => {
    [0, 502, 503, 504].forEach((s) => expect(isUnreachable(err(s))).toBe(true));
    [401, 403, 404, 422, 429, 500].forEach((s) => expect(isUnreachable(err(s))).toBe(false));
    expect(isUnreachable(err(0, "config"))).toBe(false);
    expect(isUnreachable(null)).toBe(false);
  });

  it("ofrece Reintentar solo cuando tiene sentido", () => {
    expect(isRetryable(err(0))).toBe(true);
    expect(isRetryable(err(503))).toBe(true);
    expect(isRetryable(err(429))).toBe(true);
    expect(isRetryable(err(403))).toBe(false);
  });
});
