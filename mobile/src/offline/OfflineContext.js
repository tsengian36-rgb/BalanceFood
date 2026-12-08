import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { discardPending, enqueueExpense, listPending, syncPending } from "./pendingExpenses";

const OfflineContext = createContext(null);

// Mantiene la cola de gastos pendientes y la sincroniza sola cuando el teléfono recupera internet.
export function OfflineProvider({ children, onSynced }) {
  const [pending, setPending] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const syncingRef = useRef(false);

  const refresh = useCallback(async () => setPending(await listPending()), []);

  const syncNow = useCallback(async () => {
    if (syncingRef.current) return null;
    syncingRef.current = true;
    setSyncing(true);
    try {
      const result = await syncPending();
      setLastResult(result);
      if (result.synced > 0) onSynced?.(result);
      return result;
    } finally {
      syncingRef.current = false;
      setSyncing(false);
      await refresh();
    }
  }, [onSynced, refresh]);

  const enqueue = useCallback(
    async (payload, meta) => {
      const item = await enqueueExpense(payload, meta);
      await refresh();
      return item;
    },
    [refresh],
  );

  const discard = useCallback(
    async (localId) => {
      await discardPending(localId);
      await refresh();
    },
    [refresh],
  );

  // Al abrir la app, cada vez que vuelve la conexión y cada vez que la app vuelve al frente
  // (el servidor pudo volver a estar disponible sin que cambie la red) se intenta enviar la cola.
  useEffect(() => {
    refresh().then(() => syncNow());
    const unsubscribeNet = NetInfo.addEventListener((state) => {
      if (state.isConnected && state.isInternetReachable !== false) syncNow();
    });
    const appStateSub = AppState.addEventListener("change", (state) => {
      if (state === "active") syncNow();
    });
    return () => {
      unsubscribeNet();
      appStateSub.remove();
    };
  }, [refresh, syncNow]);

  const value = useMemo(
    () => ({ pending, syncing, lastResult, enqueue, discard, syncNow, refresh }),
    [pending, syncing, lastResult, enqueue, discard, syncNow, refresh],
  );
  return <OfflineContext.Provider value={value}>{children}</OfflineContext.Provider>;
}

export function useOffline() {
  const ctx = useContext(OfflineContext);
  if (!ctx) throw new Error("useOffline debe usarse dentro de <OfflineProvider>");
  return ctx;
}
