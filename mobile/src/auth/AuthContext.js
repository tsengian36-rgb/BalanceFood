import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { setUnauthorizedHandler } from "../api/client";
import { authApi } from "../api/endpoints";
import { tokenStorage } from "./tokenStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [restoring, setRestoring] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  // 401 en cualquier pantalla -> se limpia el usuario y el navegador vuelve al login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setSessionExpired(true);
    });
  }, []);

  // Al abrir la app se intenta recuperar la sesión con el token guardado en SecureStore.
  useEffect(() => {
    (async () => {
      try {
        const token = await tokenStorage.get();
        if (token) setUser(await authApi.me());
      } catch {
        await tokenStorage.clear();
      } finally {
        setRestoring(false);
      }
    })();
  }, []);

  const startSession = useCallback(async ({ token, user: sessionUser }) => {
    await tokenStorage.set(token);
    setSessionExpired(false);
    setUser(sessionUser);
  }, []);

  const login = useCallback(async (email, password) => startSession(await authApi.login(email, password)), [startSession]);
  const signup = useCallback(async (fields) => startSession(await authApi.signup(fields)), [startSession]);

  // Revoca el token en el servidor (si hay conexión) y siempre lo borra del dispositivo.
  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      /* sin conexión: igual se cierra localmente */
    }
    await tokenStorage.clear();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      setUser(await authApi.me());
    } catch {
      /* el cliente ya maneja el 401 */
    }
  }, []);

  const value = useMemo(
    () => ({ user, restoring, sessionExpired, login, signup, logout, refreshUser, setUser }),
    [user, restoring, sessionExpired, login, signup, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
