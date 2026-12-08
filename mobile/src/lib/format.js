// 3500 -> "$3.500" (formato chileno, sin depender de Intl, que varía entre motores JS).
export function clp(value) {
  const n = Math.round(Number(value ?? 0));
  const digits = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${n < 0 ? "-" : ""}$${digits}`;
}

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

// "2026-11-28" -> "28 nov"
export function shortDate(iso) {
  if (!iso) return "";
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

export function isoDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function daysAgoISO(days, from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() - days);
  return isoDate(d);
}

export function formatDistance(km) {
  if (km == null) return null;
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1).replace(".", ",")} km`;
}

export const ROLE_LABELS = { student: "Estudiante", merchant: "Comercio", admin: "Administrador" };
export const STATUS_LABELS = { critico: "Crítico", medio: "Ajustado", holgado: "Holgado" };
