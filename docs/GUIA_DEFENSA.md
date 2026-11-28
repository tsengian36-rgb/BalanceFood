# Guía para la defensa de la Tarea 2

Formato del profesor: **25 minutos** (15 de presentación + 10 de preguntas individuales). Los tres exponen al menos un bloque.

## Presentación (15 min)

| Min | Bloque | Quién (sugerido) | Qué mostrar |
|---|---|---|---|
| 1 | Contexto | Bryan (TL) | Problema JUNAEB, web + móvil sobre la misma API, 3 roles |
| 4 | Capturas del flujo | Natalia | Login → Locales → Detalle → "Lo comí" / Nuevo gasto → confirmación → listado actualizado. Más: carga, error 422 por campo, sin conexión con *Reintentar*, 403 |
| 5 | Recorrido del código | Ian + Bryan | `src/api/client.js` (token, 401), `src/auth/tokenStorage.js` (SecureStore), `src/navigation/RootNavigator.js` (pestañas por rol), `src/lib/errors.js`, `useCurrentLocation` (GPS) y en Rails `app/policies/` |
| 3 | Tablero y Git | Bryan (TL) | Épicas E4–E7, PRs con review, ramas por funcionalidad |
| 2 | Tests | Natalia | `bundle exec rspec` (spec/requests/authorization_spec.rb) y `npm test` en `mobile/` |

## Dónde está cada cosa

| Tema | Archivo |
|---|---|
| Roles en BD | `db/migrate/20261102000001_add_role_to_users.rb`, `app/models/user.rb` (`enum :role`) |
| Autorización | `app/policies/*_policy.rb`, `ApplicationController` (`rescue_from Pundit::NotAuthorizedError` → 403) |
| Restricción por propiedad | `RestaurantPolicy#owner?`, `ExpensePolicy#owner?` |
| 401 | `ApplicationController#authenticate_with_token` |
| Permisos hacia la UI | `RestaurantPolicy#permissions` → `RestaurantSerializer` |
| Distancia (feature móvil) | `Restaurant.nearest_to` (Haversine en SQL) |
| Token seguro en el teléfono | `mobile/src/auth/tokenStorage.js` |
| 401 → login en la app | `mobile/src/api/client.js` + `AuthContext` (`setUnauthorizedHandler`) |
| Pestañas según rol | `mobile/src/navigation/RootNavigator.js` (`TABS_BY_ROLE`) |
| Errores al usuario | `mobile/src/lib/errors.js`, `components/ui.js` (`ErrorView`) |

## Preguntas probables y respuestas cortas

- **¿Dónde se guarda el token y por qué no en AsyncStorage?** En `expo-secure-store`: Keychain (iOS) / Keystore (Android), cifrado por el sistema. AsyncStorage es texto plano.
- **¿Qué pasa si el token expira?** La API responde 401; `client.js` borra el token y llama al handler de `AuthContext`, que pone `user = null`; el navegador muestra el login con "Tu sesión expiró".
- **¿Cómo funciona el logout si JWT no tiene estado?** Guardamos el `jti` en `revoked_tokens`; `authenticate_request!` rechaza tokens revocados.
- **¿Ocultar el botón basta?** No. Pundit verifica en la API; un estudiante que llame a `PATCH /restaurants/1` con curl recibe 403 (lo prueban los specs).
- **¿Diferencia 401 vs 403?** 401: no sabemos quién eres (sin token o token inválido). 403: sabemos quién eres, pero no tienes permiso.
- **¿Por qué `popTo` y no `navigate` al guardar un formulario?** En React Navigation 7, `navigate` puede apilar una pantalla nueva; `popTo` vuelve a la existente y le pasa el mensaje de confirmación.
- **¿Cómo se refresca el listado al volver?** `useApi` usa `useFocusEffect`: recarga cada vez que la pantalla toma el foco.
- **¿Por qué la distancia se calcula en el backend?** La lógica de negocio vive en la API (regla de la tarea); además así web y móvil usan el mismo cálculo.
- **¿Por qué Expo y no React Native CLI?** Permite probar con Expo Go sin compilar código nativo, maneja permisos con config plugins y genera APK con EAS.
- **¿Cómo se configura la URL de la API?** `EXPO_PUBLIC_API_URL` en `.env` (no versionado); Expo la inyecta al compilar.

## Ejercicios para practicar modificaciones en vivo

1. Permitir que el administrador también edite gastos ajenos → cambiar `ExpensePolicy#update?` y su spec.
2. Agregar el campo "descripción" al formulario de plato en la web → ya existe en la API, solo UI.
3. Mostrar el total de gastos en el encabezado de la pestaña Gastos → `navigation.setOptions`.
4. Cambiar el límite de "saldo crítico" de $3.000 a $2.500 → `BudgetRecommendationService::CRITICAL_LIMIT` y su spec.
