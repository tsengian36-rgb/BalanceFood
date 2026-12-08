import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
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

  // Al abrir la app y cada vez que vuelve la conexión se intenta enviar la cola.
  useEffect(() => {
    refresh().then(() => syncNow());
    return NetInfo.addEventListener((state) => {
      if (state.isConnected && state.isInternetReachable !== false) syncNow();
    });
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
