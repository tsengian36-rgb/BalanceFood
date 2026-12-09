// ESLint (flat config) con las reglas oficiales de Expo / React Native.
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  { ignores: ["dist/*", "dist-web/*", "android/*", "ios/*", "coverage/*"] },
  {
    // Reglas del React Compiler (eslint-plugin-react-hooks 6+): son recomendaciones de rendimiento,
    // no errores de funcionamiento. Se reportan como advertencias mientras se migran las pantallas.
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/use-memo": "warn",
    },
  },
  {
    files: ["__tests__/**", "jest.setup.js"],
    // expo-secure-store se reemplaza por un mock con __reset en jest.setup.js.
    rules: { "import/namespace": "off" },
    languageOptions: { globals: { jest: "readonly", describe: "readonly", it: "readonly", test: "readonly", expect: "readonly", beforeEach: "readonly", afterEach: "readonly", beforeAll: "readonly", afterAll: "readonly" } },
  },
]);
