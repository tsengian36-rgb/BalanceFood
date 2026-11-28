import { useCallback, useState } from "react";
import * as Location from "expo-location";

// Característica móvil: obtiene la ubicación del teléfono (GPS) previa autorización del usuario.
// La distancia a cada local la calcula la API (Haversine en PostgreSQL); la app solo envía lat/lng.
export function useCurrentLocation() {
  const [coords, setCoords] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | locating | ready | denied | error

  const locate = useCallback(async () => {
    setStatus("locating");
    try {
      const { status: permission } = await Location.requestForegroundPermissionsAsync();
      if (permission !== "granted") {
        setStatus("denied");
        return null;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const next = { lat: position.coords.latitude, lng: position.coords.longitude };
      setCoords(next);
      setStatus("ready");
      return next;
    } catch {
      setStatus("error");
      return null;
    }
  }, []);

  const clear = useCallback(() => {
    setCoords(null);
    setStatus("idle");
  }, []);

  return { coords, status, locate, clear };
}
