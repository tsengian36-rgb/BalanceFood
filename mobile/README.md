# BalanceFood — App móvil (React Native + Expo)

Segunda interfaz de BalanceFood. Consume **la misma API Rails** que la web
([BalanceFood-Backend](https://github.com/tsengian36-rgb/BalanceFood-Backend)) y trabaja con los datos reales de PostgreSQL.
No tiene backend propio ni duplica reglas de negocio: el saldo, el presupuesto diario, la proyección,
la distancia a cada local y los permisos los calcula la API.

## Pantallas

| Rol | Pestañas | Pantallas |
|---|---|---|
| Sin sesión | — | **Login**, **Registro** (elige estudiante o comercio), **Servidor** (dirección de la API) |
| Estudiante | Inicio · Locales · Gastos · Cuenta | **Inicio** (saldo, presupuesto de hoy, proyección, alerta, accesos rápidos y gráfico de 7 días) · **¿Qué como hoy?** (recomendador por campus) · **Locales** (filtro por campus y *Cerca de mí* con GPS) · **Detalle del local** (carta, "Lo comí", *Cómo llegar*) · **Mis gastos** (listado del mes y pendientes sin conexión) · **Formulario de gasto** (crear/editar) · **Cuenta** (monto de la beca, servidor, cerrar sesión) |
| Comercio | Mis locales · Catálogo · Cuenta | **Mis locales** · **Carta** (disponible/agotado, editar, eliminar) · **Formulario de plato** (crear/editar) · Catálogo · Cuenta |
| Administrador | Gestionar · Catálogo · Cuenta | Igual que comercio, pero sobre **todos** los locales. Campus y roles se administran en la web. |

### Flujos de negocio completos

1. **Estudiante — gastos:** Login → *Gastos* (listado) → *+ Nuevo gasto* o tocar un gasto (detalle/edición) → Guardar → vuelve al listado con **"Gasto registrado/actualizado"** y el total recalculado.
2. **Estudiante — consumo desde la carta:** *Locales* → detalle del local → **Lo comí** → confirmación → `POST /expenses` con el plato → aviso de éxito → *Ver mis gastos*.
3. **Comercio — carta:** Login → *Mis locales* → *Administrar carta* → *Agregar/Editar plato* → Guardar → vuelve a la carta con **"Plato agregado/actualizado"**.

**¿Por qué estas pantallas y no todas las de la web?** En el teléfono el estudiante necesita registrar lo que come
en el momento y encontrar dónde comer cerca; el comercio necesita marcar platos agotados o cambiar un precio
desde el mostrador. Tareas de escritorio como crear campus, administrar roles o crear/eliminar locales quedan en la web.

### Característica móvil: locales cercanos (geolocalización)

*Cerca de mí* pide permiso de ubicación con `expo-location`, obtiene la posición del GPS y llama a
`GET /api/v1/restaurants?lat=…&lng=…`. La API ordena los locales por distancia (fórmula de Haversine en PostgreSQL)
y devuelve `distance_km`, que la app muestra en cada tarjeta. Si el permiso se niega o el GPS falla, se muestra un aviso
y la lista sigue funcionando sin ordenar. *Cómo llegar* abre la app de mapas nativa con las coordenadas del local.

## Descargar e instalar el APK

El APK de Android (`BalanceFood-2.3.0.apk`, paquete `cl.utem.balancefood`) funciona en teléfonos ARM y en emuladores x86_64.
Viene conectado a la API publicada en el servidor del curso: **`https://apisecondfood.frubilarz.cl/api/v1`**.

1. Copiar el APK al teléfono e instalarlo (Android pide permitir "instalar apps de origen desconocido").
   Si había una versión anterior, se actualiza encima sin desinstalar.
2. Abrir BalanceFood e ingresar con un usuario de prueba (botones *Estudiante*, *Comercio* o *Admin* del login).

Para usar otra API (por ejemplo la de tu computador en la misma Wi‑Fi), en el login tocar **Servidor: … Cambiar**,
escribir `192.168.1.20:3000` (API levantada con `bin/rails s -b 0.0.0.0`), **Probar conexión** y **Guardar y volver**.
La app completa `https://` para dominios, `http://` para IPs de la red local y `/api/v1`. En un emulador de Android Studio
tu computador es `10.0.2.2:3000`. *Usar la dirección por defecto* vuelve a la API publicada.

## Requisitos

- Node.js 20 o superior y npm.
- La API corriendo (local o desplegada). Ver el README del backend.
- Para probar: la app **Expo Go** (Android o iOS) en un teléfono en la misma red Wi‑Fi, **o** un emulador
  (Android Studio con un AVD) **o** el simulador de iOS (Xcode, solo macOS).

## Instalación y ejecución

```bash
cd mobile
npm install
cp .env.example .env        # y edita EXPO_PUBLIC_API_URL
npx expo start              # escanea el QR con Expo Go, o presiona "a" (Android) / "i" (iOS)
```

### Variables de entorno

| Variable | Ejemplo | Uso |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | `https://apisecondfood.frubilarz.cl/api/v1` | URL base de la API con la que se compila la app. Para desarrollo en un teléfono físico usa la **IP de tu computador** en la red local (`http://192.168.1.20:3000/api/v1`), no `localhost`. |

La URL no está escrita en el código: `src/config.js` la lee de `process.env.EXPO_PUBLIC_API_URL`, que Expo inyecta
desde el archivo `.env` (no versionado). Además, la pantalla **Servidor** permite cambiarla sin recompilar (se guarda en el
teléfono y prueba la conexión con `GET /campuses` antes de guardarla). Si no hay ninguna, el login lo indica en rojo.

Para que el teléfono llegue a una API local, levántala escuchando en la red: `bin/rails s -b 0.0.0.0`.

### Generar el APK

Con EAS (en la nube, requiere cuenta Expo gratuita):

```bash
npx eas-cli@latest build -p android --profile preview
```

O localmente, con Android SDK 37, NDK 27.1 y JDK 17 o superior:

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease     # → app/build/outputs/apk/release/app-release.apk
```

El APK 2.3.0 se compiló así, con `EXPO_PUBLIC_API_URL=https://apisecondfood.frubilarz.cl/api/v1` (firma de depuración de la plantilla de Expo, suficiente para instalarlo y evaluarlo;
para publicar en Google Play hay que firmarlo con una llave propia). En `app.json` se bloquean los permisos que la app no usa
y se habilita HTTP sin TLS solo para poder probar contra la API en la red local.

## Autenticación móvil

1. `LoginScreen` envía `POST /api/v1/auth/login`; la API responde un **JWT** (HS256, expira en 24 h, con `jti`).
2. El token se guarda con **`expo-secure-store`** (`src/auth/tokenStorage.js`): **Keychain** en iOS y **Keystore** en Android,
   con la opción `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. Nunca en texto plano ni en AsyncStorage.
3. `src/api/client.js` agrega `Authorization: Bearer <token>` a cada petición.
4. Si la API responde **401** (token vencido o revocado), el cliente borra el token y avisa a `AuthContext`, que deja
   `user = null`; `RootNavigator` muestra entonces el **Login** con el aviso *"Tu sesión expiró"*.
5. *Cerrar sesión* llama a `DELETE /api/v1/auth/logout` (la API revoca el `jti`) y borra el token del dispositivo.
6. Al abrir la app, `AuthContext` recupera el token de SecureStore y valida la sesión con `GET /auth/me`.

## Roles y matriz de permisos

Los permisos se verifican **en la API** con Pundit (401 sin sesión, 403 sin permiso). La app solo muestra u oculta
pestañas y botones según `user.role` y el objeto `permissions` que la API entrega en cada local y plato.

| Acción | Administrador | Comercio | Estudiante |
|---|---|---|---|
| Ver locales, cartas y precios | Sí | Sí | Sí |
| Registrar, editar y eliminar gastos | Solo los propios | Solo los propios | Solo los propios |
| Ver panel de beca y proyección | — | — | Sí |
| Crear, editar, eliminar platos | De cualquier local | Solo de sus locales | No (403) |
| Crear/editar/eliminar locales | Todos | Solo los propios | No (403) |
| Crear/editar/eliminar campus | Sí (web) | No (403) | No (403) |
| Cambiar roles de usuarios | Sí (web) | No (403) | No (403) |

## Sin conexión (offline first)

- **Lecturas:** `useApi` guarda la última respuesta de cada pantalla (`src/offline/cache.js`, AsyncStorage). Sin red, o con el
  servidor caído o reiniciándose (502/503/504, por ejemplo durante un despliegue), se muestra esa copia con el aviso
  *"Sin conexión: mostrando datos guardados el dd/mm hh:mm"*. La sesión no se cierra: solo un 401 obliga a volver a ingresar.
- **Gastos nuevos:** si no hay red, `POST /expenses` no se pierde: queda en una cola (`src/offline/pendingExpenses.js`) que se
  muestra en *Mis gastos* como "Pendientes de sincronizar". Se envía sola al volver internet (`NetInfo`) y cada vez que la app
  vuelve al frente, y el listado y el saldo se recargan. Si la API rechaza un gasto (422), queda en la cola con el motivo y se puede descartar.
- La API sigue siendo la que valida y calcula todo; al cerrar sesión se borran la caché y la cola del teléfono.

## Manejo de errores

| Situación | Comportamiento en la app |
|---|---|
| Carga de datos | `ActivityIndicator` con texto; *pull-to-refresh* en los listados |
| Operación exitosa | Aviso verde ("Gasto registrado", "Plato actualizado"…) |
| Datos inválidos (422) | Mensaje debajo de cada campo (`fieldErrorsFrom`) |
| No autenticado (401) | Vuelve al login con "Tu sesión expiró" |
| Sin permiso (403) | "No tienes permisos para realizar esta acción." + botón *Volver* |
| Recurso inexistente (404) | Mensaje + botón *Volver* a una pantalla válida |
| Sin conexión | Barra "Sin conexión" (NetInfo) + datos guardados + mensaje con botón **Reintentar** (timeout de 20 s) |
| Servidor caído o reiniciándose (502/503/504) | "El servidor no está disponible en este momento…", datos guardados y gastos en cola; la sesión se mantiene |

Nunca se muestran trazas ni JSON crudo (`src/lib/errors.js`). Se respetan zonas seguras (`react-native-safe-area-context`),
el teclado (`KeyboardAvoidingView`) y el botón Atrás de Android (native stack).

## Tests

```bash
cd mobile
npm test
```

39 tests con **Jest** (`jest-expo`) y **React Native Testing Library** en `__tests__/`:

| Archivo | Qué verifica |
|---|---|
| `LoginScreen.test.js` | Errores por campo sin llamar a la API; envía credenciales; muestra el error de credenciales |
| `apiClient.test.js` | URL desde variable de entorno, token desde SecureStore, 401 borra el token y vuelve al login, 403 con mensaje claro, 422 por campo, sin red = status 0 |
| `validation.test.js` | Validaciones de login, registro, gasto y plato |
| `ErrorView.test.js` | *Reintentar* sin conexión; *Volver* (sin reintentar) ante 403 |
| `format.test.js` | Pesos chilenos, fechas y distancias |
| `serverConfig.test.js` | Dirección del servidor: normalización (`https` para dominios, `http` en la red local), valor por defecto y persistencia |
| `pendingExpenses.test.js` | Cola sin conexión: guarda, sincroniza en orden, se detiene sin red o con el servidor caído (502) y marca los rechazados (422) |
| `errors.test.js` | Mensajes por código; 0/502/503/504 cuentan como "sin conexión"; cuándo ofrecer *Reintentar* |
| `demoServer.test.js` | Modo demo: se activa con «demo», login y 401, permisos 403 por rol, validaciones 422, resumen y recomendador, datos persistentes y reinicio |

## Modo demo (sin servidor)

Para mostrar la app aunque la API no esté disponible (o sin internet), la app trae un **servidor simulado**
(`src/demo/demoServer.js`) con las mismas rutas `/api/v1`, roles, validaciones y cálculos que la API Rails.
El cliente (`src/api/client.js`) es el único punto de salida: si la dirección del servidor es `demo://balancefood`,
responde el servidor simulado en vez de hacer `fetch`. Los datos de ejemplo (5 usuarios, 2 campus, 4 locales,
15 productos y gastos del mes) se guardan en AsyncStorage, así que lo que se registra se mantiene al cerrar la app.

- **Activarlo:** en el login, *«¿Sin servidor? Usar modo demo»* (o *«Probar en modo demo»* si el servidor falló),
  o en **Cuenta → Servidor → Usar modo demo**. También se puede escribir `demo` como dirección.
- **Se nota:** una franja amarilla *«Modo demo · datos de ejemplo guardados en este teléfono»*.
- **Reiniciar o salir:** **Cuenta → Servidor** → *Reiniciar datos de la demo*, o escribir la dirección de la API real.
- **Versión web de la demo:** `EXPO_PUBLIC_API_URL=demo npx expo export --platform web` genera la app con el modo
  demo activado por defecto (es la que se muestra junto a la web en la página de demostración).

## Estructura

```
mobile/
├── App.js                     # Providers: SafeArea, Auth, NavigationContainer
├── app.json                   # Nombre, ícono, permisos de ubicación, plugins
├── src/
│   ├── config.js              # EXPO_PUBLIC_API_URL
│   ├── api/client.js          # fetch + token + errores + 401
│   ├── api/endpoints.js       # Endpoints de la API Rails
│   ├── auth/                  # AuthContext y tokenStorage (SecureStore)
│   ├── navigation/            # RootNavigator: stacks y pestañas por rol
│   ├── screens/               # 13 pantallas
│   ├── offline/               # Caché, cola de gastos y sincronización
│   ├── components/            # Botones, campos, errores, estados vacíos
│   ├── hooks/                 # useApi (recarga al enfocar), ubicación, conectividad
│   └── lib/                   # Formatos, mensajes de error y validaciones
└── __tests__/                 # Jest + React Native Testing Library
```

## Usuarios de prueba

Creados por `bin/rails db:seed` en la API (contraseña `Password123`):

| Rol | Correo |
|---|---|
| Estudiante | `estudiante@balancefood.cl` |
| Comercio | `comercio@balancefood.cl` (dueño de *Casino Don Lucho* y *Cafetería Dieciocho*) |
| Comercio | `comercio2@balancefood.cl` (sin locales: sirve para probar el 403 sobre locales ajenos) |
| Administrador | `admin@balancefood.cl` |
