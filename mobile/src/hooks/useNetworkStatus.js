import { useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";

// true mientras el dispositivo no tenga internet (se usa para mostrar un aviso persistente).
export function useIsOffline() {
  const [offline, setOffline] = useState(false);
  useEffect(
    () =>
      NetInfo.addEventListener((state) => {
        setOffline(state.isConnected === false || state.isInternetReachable === false);
      }),
    [],
  );
  return offline;
}
