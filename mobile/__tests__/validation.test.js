import { validateExpense, validateLogin, validateMenuItem, validateSignup } from "../src/lib/validation";

describe("validaciones de formularios", () => {
  it("login: exige correo válido y contraseña", () => {
    expect(validateLogin({ email: "", password: "" })).toEqual({
      email: "Ingresa tu correo",
      password: "Ingresa tu contraseña",
    });
    expect(validateLogin({ email: "camila@", password: "x" }).email).toMatch(/formato/);
    expect(validateLogin({ email: "camila@utem.cl", password: "Password123" })).toEqual({});
  });

  it("registro: contraseña de al menos 8 caracteres y nombre obligatorio", () => {
    const errors = validateSignup({ name: " ", email: "a@b.cl", password: "corta" });
    expect(errors.name).toBeDefined();
    expect(errors.password).toBe("Debe tener al menos 8 caracteres");
  });

  it("gasto: monto entero positivo y fecha no futura", () => {
    const today = "2026-11-28";
    expect(validateExpense({ description: "Almuerzo", amount: "3500", spent_on: "2026-11-27" }, today)).toEqual({});
    expect(validateExpense({ description: "", amount: "0", spent_on: "28-11-2026" }, today)).toEqual({
      description: "Describe el gasto",
      amount: "Ingresa un monto entero mayor que 0",
      spent_on: "Usa el formato AAAA-MM-DD",
    });
    expect(validateExpense({ description: "x", amount: "100", spent_on: "2026-12-01" }, today).spent_on).toBe(
      "No puede ser una fecha futura",
    );
  });

  it("plato: precio entre 1 y 100.000", () => {
    expect(validateMenuItem({ name: "Cazuela", price: "3600" })).toEqual({});
    expect(validateMenuItem({ name: "Cazuela", price: "-1" }).price).toBeDefined();
    expect(validateMenuItem({ name: "Caviar", price: "250000" }).price).toMatch(/100\.000/);
  });
});
