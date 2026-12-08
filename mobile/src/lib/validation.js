// Validaciones de formulario para dar feedback inmediato.
// Son solo de UX: la API vuelve a validar todo y responde 422 si algo no cumple.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email?.trim()) errors.email = "Ingresa tu correo";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "El correo no tiene un formato válido";
  if (!password) errors.password = "Ingresa tu contraseña";
  return errors;
}

export function validateSignup({ name, email, password }) {
  const errors = validateLogin({ email, password });
  if (!name?.trim()) errors.name = "Ingresa tu nombre";
  if (password && password.length < 8) errors.password = "Debe tener al menos 8 caracteres";
  return errors;
}

export function validateExpense({ description, amount, spent_on: spentOn }, today) {
  const errors = {};
  const value = Number(amount);
  if (!description?.trim()) errors.description = "Describe el gasto";
  if (!Number.isInteger(value) || value <= 0) errors.amount = "Ingresa un monto entero mayor que 0";
  if (!spentOn || !DATE_RE.test(spentOn)) errors.spent_on = "Usa el formato AAAA-MM-DD";
  else if (today && spentOn > today) errors.spent_on = "No puede ser una fecha futura";
  return errors;
}

export function validateMenuItem({ name, price }) {
  const errors = {};
  const value = Number(price);
  if (!name?.trim()) errors.name = "Ingresa el nombre del plato";
  if (!Number.isInteger(value) || value <= 0) errors.price = "El precio debe ser un entero mayor que 0";
  else if (value > 100000) errors.price = "El precio no puede superar $100.000";
  return errors;
}
