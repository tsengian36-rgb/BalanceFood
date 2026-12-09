import AsyncStorage from "@react-native-async-storage/async-storage";
import { expensesApi } from "../api/endpoints";
import { isUnreachable } from "../lib/errors";

// Cola de gastos registrados sin conexión. Cuando vuelve internet se envían a la API en orden
// (POST /expenses); la API valida y calcula todo como siempre. Si la API rechaza uno (422),
// se deja en la cola con el motivo para que el usuario lo revise o lo descarte.
const KEY = "balancefood_pending_expenses";

async function load() {
  try {
    return JSON.parse((await AsyncStorage.getItem(KEY)) || "[]");
  } catch {
    return [];
  }
}

async function save(list) {
  await AsyncStorage.setItem(KEY, JSON.stringify(list));
}

export async function listPending() {
  return load();
}

// `payload` es exactamente lo que se enviaría a la API; `label` y `amount` solo se usan para mostrarlo.
export async function enqueueExpense(payload, { label, amount } = {}) {
  const list = await load();
  const item = {
    localId: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    payload,
    label: label || payload.description || "Gasto",
    amount: amount ?? payload.amount ?? null,
    queuedAt: new Date().toISOString(),
    error: null,
  };
  await save([...list, item]);
  return item;
}

export async function discardPending(localId) {
  await save((await load()).filter((x) => x.localId !== localId));
}

export async function clearPending() {
  await AsyncStorage.removeItem(KEY);
}

// Envía la cola. Se detiene si no alcanza la API (sin internet o servidor caído) para reintentar más tarde.
// Devuelve cuántos se sincronizaron, cuántos fueron rechazados y si quedó sin red.
export async function syncPending({ create = expensesApi.create } = {}) {
  const list = await load();
  const remaining = [];
  let synced = 0;
  let rejected = 0;
  let offline = false;

  for (const item of list) {
    if (offline) {
      remaining.push(item);
      continue;
    }
    try {
      await create(item.payload);
      synced += 1;
    } catch (err) {
      if (isUnreachable(err)) {
        offline = true;
        remaining.push(item);
      } else if (err?.status === 401) {
        // Sesión vencida: se conserva para enviarlo después de volver a ingresar.
        remaining.push(item);
        offline = true;
      } else {
        rejected += 1;
        remaining.push({ ...item, error: err?.message || "La API rechazó este gasto" });
      }
    }
  }

  await save(remaining);
  return { synced, rejected, offline, pending: remaining.length };
}
