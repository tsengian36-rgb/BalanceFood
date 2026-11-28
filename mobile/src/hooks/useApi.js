import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";

// Carga datos de la API cada vez que la pantalla recibe el foco (así el listado
// se ve actualizado al volver de un formulario). Expone loading, refreshing (pull-to-refresh) y error.
export function useApi(loader, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const requestId = useRef(0);
  const hasData = useRef(false);

  const run = useCallback(async ({ isRefresh = false } = {}) => {
    const id = ++requestId.current;
    // Solo se muestra el indicador de carga completo la primera vez; luego se refresca en segundo plano.
    if (isRefresh) setRefreshing(true);
    else if (!hasData.current) setLoading(true);
    setError(null);
    try {
      const result = await loader();
      if (id === requestId.current) {
        hasData.current = true;
        setData(result);
      }
    } catch (err) {
      if (id === requestId.current) setError(err);
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useFocusEffect(
    useCallback(() => {
      run();
      return () => {
        requestId.current++;
      };
    }, [run])
  );

  return { data, setData, error, loading, refreshing, reload: run, refresh: () => run({ isRefresh: true }) };
}
