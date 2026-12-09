// Versión web (vista previa y demo publicada): SecureStore no existe en el navegador.
// En Android/iOS se usa tokenStorage.js (Keystore/Keychain).
const TOKEN_KEY = "balancefood_token";

export const tokenStorage = {
  get: async () => window.localStorage.getItem(TOKEN_KEY),
  set: async (token) => window.localStorage.setItem(TOKEN_KEY, token),
  clear: async () => window.localStorage.removeItem(TOKEN_KEY),
};
