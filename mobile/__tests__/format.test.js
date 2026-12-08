import { clp, formatDistance, shortDate } from "../src/lib/format";

describe("formatos", () => {
  it("pesos chilenos", () => {
    expect(clp(3500)).toBe("$3.500");
    expect(clp(1250000)).toBe("$1.250.000");
    expect(clp(-800)).toBe("-$800");
  });

  it("fechas cortas", () => {
    expect(shortDate("2026-11-28")).toBe("28 nov");
  });

  it("distancias en metros o kilómetros", () => {
    expect(formatDistance(0.09)).toBe("90 m");
    expect(formatDistance(5.4)).toBe("5,4 km");
    expect(formatDistance(null)).toBeNull();
  });
});
