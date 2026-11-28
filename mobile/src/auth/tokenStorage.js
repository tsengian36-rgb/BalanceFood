import * as SecureStore from "expo-secure-store";

// El JWT se guarda cifrado por el sistema operativo:
// Keychain en iOS y Keystore (EncryptedSharedPreferences) en Android. Nunca en texto plano.
const TOKEN_KEY = "balancefood_token";

export const tokenStorage = {
  get: () => SecureStore.getItemAsync(TOKEN_KEY),
  set: (token) =>
    SecureStore.setItemAsync(TOKEN_KEY, token, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    }),
  clear: () => SecureStore.deleteItemAsync(TOKEN_KEY),
};
