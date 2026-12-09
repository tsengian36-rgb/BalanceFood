import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { isUnreachable } from "../lib/errors";
import { readCache, writeCache } from "../offline/cache";

// Carga datos de la API cada vez que la pantalla recibe el foco (así el listado se ve
// actualizado al volver de un formulario). Expone loading, refreshing (pull-to-refresh) y error.
//
// Con `cacheKey`, guarda la última respuesta exitosa; si no se alcanza la API (sin internet o
// servidor caído) muestra
// esa copia y entrega `stale` con la fecha en que se guardó (modo sin conexión).
export function useApi(loader, deps = [], { cacheKey } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [stale, setStale] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const requestId = useRef(0);
  const hasData = useRef(false);
  const lastLoadedAt = useRef(null);

  const run = useCallback(
    async ({ isRefresh = false } = {}) => {
      const id = ++requestId.current;
      // Solo se muestra el indicador de carga completo la primera vez; luego se refresca en segundo plano.
      if (isRefresh) setRefreshing(true);
      else if (!hasData.current) setLoading(true);
      setError(null);
      try {
        const result = await loader();
        if (id === requestId.current) {
          hasData.current = true;
          lastLoadedAt.current = new Date().toISOString();
          setData(result);
          setStale(null);
          if (cacheKey) writeCache(cacheKey, result);
        }
      } catch (err) {
        if (id !== requestId.current) return;
        setError(err);
        // Sin conexión con datos ya cargados: se mantienen y se avisa desde cuándo son.
        if (isUnreachable(err) && hasData.current && lastLoadedAt.current) setStale(lastLoadedAt.current);
        if (cacheKey && isUnreachable(err) && !hasData.current) {
          const cached = await readCache(cacheKey);
          if (cached && id === requestId.current) {
            hasData.current = true;
            setData(cached.data);
            setStale(cached.savedAt);
          }
        }
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    // Las dependencias las define quien llama (deps), igual que en useEffect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [...deps, cacheKey],
  );

  useFocusEffect(
    useCallback(() => {
      run();
      return () => {
        requestId.current++;
      };
    }, [run]),
  );

  return { data, setData, error, stale, loading, refreshing, reload: run, refresh: () => run({ isRefresh: true }) };
}
