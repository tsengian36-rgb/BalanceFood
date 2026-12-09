# BalanceFood

**Que tu beca JUNAEB llegue a fin de mes.** Plataforma web y móvil para que estudiantes con la Beca de Alimentación
JUNAEB comparen precios reales de los locales de su campus, registren lo que comen y sepan cuánto pueden gastar cada día.

Proyecto de **Computación Web y Móvil (INFO8)** — Universidad Tecnológica Metropolitana.
Equipo: Bryan Avila Gatica · Ian Tseng Pereira · Natalia Torres Flores.

## El problema

Las plataformas de las concesionarias (Edenred, Pluxee) muestran el saldo y una lista estática de locales, pero no los
precios de los platos. Sin esa información, los estudiantes gastan de más a comienzo de mes y se quedan sin saldo antes
de la recarga. Los locales pequeños cerca de los campus tampoco tienen dónde publicar su carta.

## La solución

| Para | Qué ofrece BalanceFood |
|---|---|
| Estudiante | Catálogo público de locales y cartas con precios, por campus o **por cercanía (GPS)** · registro de gastos con un toque desde la carta · panel con saldo, **presupuesto diario** según días hábiles restantes, **proyección a fin de mes y alerta de déficit** · recomendador "¿Qué como hoy?" · **funciona sin conexión** y sincroniza después |
| Comercio | Publica sus locales y mantiene la carta (precios, disponibilidad) desde la web o el teléfono |
| Administrador | Gestiona campus, cualquier local y los roles de los usuarios |

## Repositorios

| Componente | Ubicación | Stack |
|---|---|---|
| API REST | [BalanceFood-Backend](https://github.com/tsengian36-rgb/BalanceFood-Backend) | Ruby 3.3 · Rails 7.1 (API) · PostgreSQL · JWT · Pundit · RSpec · Swagger |
| Aplicación web | [BalanceFood-Frontend](https://github.com/tsengian36-rgb/BalanceFood-Frontend) | React 18 · Vite · React Router · Vitest |
| Aplicación móvil | [`mobile/`](mobile/) (este repositorio) · **APK 2.3.0** | React Native 0.88 · Expo SDK 58 · React Navigation 7 · Jest |

## Arquitectura

```
┌──────────────────────┐
│ Web (React + Vite)   │──┐   HTTPS + JSON
└──────────────────────┘  │   Authorization: Bearer <JWT>
                          ├──────────────────────────────► ┌───────────────────────────┐      ┌──────────────┐
┌──────────────────────┐  │                                │ API Rails (/api/v1)       │ ───► │  PostgreSQL  │
│ Móvil (React Native) │──┘                                │ auth JWT · Pundit · rswag │      └──────────────┘
│ token en SecureStore │                                   │ única lógica de negocio   │
└──────────────────────┘                                   └───────────────────────────┘
```

Web y móvil son dos interfaces del **mismo** backend y la **misma** base de datos. Las reglas de negocio
(saldo, presupuesto, proyección, distancia, permisos) viven solo en la API.

## Modelo de datos

```
users (role: student|merchant|admin, monthly_allowance)
  ├─< expenses (amount, spent_on, description) >─┐
  └─< restaurants (owner_id) >─< menu_items (price, category, available)
campuses ─< restaurants (campus_id, latitude, longitude)
revoked_tokens (jti) — logout real de JWT
```

Claves foráneas reales, índices en FK y campos de búsqueda, restricciones `NOT NULL`, `UNIQUE` y `CHECK`
(precio > 0, rol válido, coordenadas en rango). Detalle en el README del backend.

## Roles y matriz de permisos

La autorización se verifica **en la API** con Pundit: sin sesión → **401**, sin permiso → **403**.
Web y móvil ocultan las acciones que el rol no puede hacer, pero ocultar botones no es la seguridad: la API decide.

| Acción | Administrador | Comercio | Estudiante | Sin sesión |
|---|---|---|---|---|
| Ver campus, locales, cartas y precios | Sí | Sí | Sí | Sí |
| Crear, editar y eliminar campus | Sí | No (403) | No (403) | 401 |
| Crear un local | Sí | Sí (queda como dueño) | No (403) | 401 |
| Editar o eliminar un local y su carta | Todos | **Solo los propios** | No (403) | 401 |
| Registrar, editar y eliminar gastos | Solo los propios | Solo los propios | Solo los propios | 401 |
| Panel de beca y recomendador | — | — | Sí | 401 |
| Listar usuarios y cambiar roles | Sí (no el propio) | No (403) | No (403) | 401 |

- **Restricción por rol:** solo el administrador crea campus y cambia roles.
- **Restricción por propiedad:** un comercio solo edita los locales y platos de los que es dueño; cada usuario solo edita sus gastos.

## Usuarios de prueba

Creados por `bin/rails db:seed` (contraseña **`Password123`** para todos):

| Rol | Correo | Para probar |
|---|---|---|
| Estudiante | `estudiante@balancefood.cl` | Panel, recomendador, gastos, "Lo comí" |
| Comercio | `comercio@balancefood.cl` | Dueño de *Casino Don Lucho* y *Cafetería Dieciocho* |
| Comercio | `comercio2@balancefood.cl` | 403 al intentar editar locales ajenos |
| Administrador | `admin@balancefood.cl` | Campus, roles, todos los locales |

## Cómo levantar todo en local

```bash
# 1. API (puerto 3000)
git clone https://github.com/tsengian36-rgb/BalanceFood-Backend && cd BalanceFood-Backend
bundle install && bin/rails db:create db:migrate db:seed
bin/rails s -b 0.0.0.0

# 2. Web (puerto 5173)
git clone https://github.com/tsengian36-rgb/BalanceFood-Frontend && cd BalanceFood-Frontend
npm install && cp .env.example .env && npm run dev

# 3. Móvil
cd BalanceFood/mobile
npm install && cp .env.example .env     # EXPO_PUBLIC_API_URL=http://<IP-de-tu-PC>:3000/api/v1
npx expo start                          # Expo Go o emulador
```

## Tests (un comando por componente)

| Componente | Comando | Contenido |
|---|---|---|
| API | `bundle exec rspec` | 128 ejemplos: modelos, servicios, políticas Pundit, **autorización 200/403/401 por endpoint**, flujo de auth, límite de intentos y specs Swagger |
| Web | `npm test` | 25 tests (Vitest + Testing Library) |
| Móvil | `cd mobile && npm test` | 39 tests (Jest + React Native Testing Library) |

Los tres repositorios tienen CI en GitHub Actions que corre estos tests en cada Pull Request.

## App móvil: APK

`BalanceFood-2.3.0.apk` (paquete `cl.utem.balancefood`, Android 7 o superior, teléfonos ARM y emuladores x86_64).
Viene conectada a la API publicada (`https://apisecondfood.frubilarz.cl`); se instala y se usa sin configurar nada.
Si el servidor no responde, el login ofrece el **modo demo**: la app funciona con un servidor simulado y datos de ejemplo
guardados en el teléfono (ver [Modo demo](mobile/README.md#modo-demo-sin-servidor)).
Detalles: [`mobile/README.md`](mobile/README.md#descargar-e-instalar-el-apk).
Para publicarlo, subirlo como adjunto de un *Release* de GitHub (Releases → Draft a new release).

## Capturas, video y defensa

- Capturas del flujo móvil y del comportamiento por rol (móvil y web): [`docs/CAPTURAS.md`](docs/CAPTURAS.md).
- Guion del video de 3 a 5 minutos: [`docs/GUION_VIDEO.md`](docs/GUION_VIDEO.md).
- Guía para la defensa (dónde está cada cosa, preguntas probables): [`docs/GUIA_DEFENSA.md`](docs/GUIA_DEFENSA.md).
- Modo demo (web y celular sin servidor) y narración del video que lo explica: [`docs/NARRACION_DEMO.md`](docs/NARRACION_DEMO.md).

## Documentación de la API

Swagger/OpenAPI generado con rswag en `/api-docs` (incluye roles, códigos 401/403/422 y esquemas).

## Gestión del proyecto

- Flujo del tablero: **BACKLOG → DESARROLLO → REVISIÓN → QA → PRODUCCIÓN**.
- Épicas, historias y tareas técnicas de la Tarea 2: [`docs/TABLERO_TAREA2.md`](docs/TABLERO_TAREA2.md).
- Ramas por funcionalidad, Pull Requests con code review de otro integrante y merge a `main`.

| Etapa | Tech Lead | Software Engineers |
|---|---|---|
| Tarea 1 (Web) | Natalia Torres Flores | Bryan Avila Gatica · Ian Tseng Pereira |
| Tarea 2 (Móvil) | Bryan Avila Gatica | Ian Tseng Pereira · Natalia Torres Flores |
| Tarea 3 (Evolución) | Ian Tseng Pereira | Natalia Torres Flores · Bryan Avila Gatica |

## Uso de inteligencia artificial

Se usó IA como apoyo para generar código, tests y documentación. Cada integrante revisó, probó y es responsable
del código que incorporó, y puede explicarlo y modificarlo.
