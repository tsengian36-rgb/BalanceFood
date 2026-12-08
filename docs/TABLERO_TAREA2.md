# Tablero — Tarea 2 (Aplicación móvil, roles y autorización)

Jerarquía **Épica → Historia de usuario → Tarea técnica** para cargar en el tablero (Jira) con las columnas
**BACKLOG → DESARROLLO → REVISIÓN → QA → PRODUCCIÓN**.

Tech Lead de esta etapa (rotación de la Tarea 0): **Bryan Avila Gatica**. Software Engineers: **Ian Tseng Pereira**, **Natalia Torres Flores**.
Los responsables son una propuesta: ajústenlos a quién hizo realmente cada tarea y vinculen el Pull Request de cada una.

---

## Épica E4 — Roles y autorización (API, web y móvil)

**HU10.** Como administrador, quiero que cada usuario tenga un rol para que solo las personas autorizadas puedan modificar el catálogo.
| ID | Tarea técnica | Repo | Responsable |
|---|---|---|---|
| T10.1 | Migración `users.role` (enum entero con `CHECK`) e índice | Backend | Bryan |
| T10.2 | Integrar Pundit: `ApplicationPolicy`, `rescue_from Pundit::NotAuthorizedError` → 403 JSON | Backend | Bryan |
| T10.3 | Registro: permitir rol estudiante o comercio; ignorar `admin` | Backend | Ian |
| T10.4 | `GET/PATCH /admin/users` para listar y cambiar roles (admin no cambia el propio) | Backend | Natalia |

**HU11.** Como comercio, quiero administrar solo mis locales y su carta para que otros no modifiquen mis precios.
| ID | Tarea técnica | Repo | Responsable |
|---|---|---|---|
| T11.1 | Migraciones `restaurants.owner_id` y `campus_id` (FK) + entidad `Campus` | Backend | Ian |
| T11.2 | `RestaurantPolicy` y `MenuItemPolicy` (propiedad) y `GET /restaurants/mine` | Backend | Bryan |
| T11.3 | Serializar `permissions` por local/plato para que las interfaces muestren u oculten botones | Backend | Natalia |
| T11.4 | Web: rutas protegidas por rol, menú según rol, páginas 403/404 | Web | Natalia |
| T11.5 | Web: "Mis locales" y gestor de carta según permisos | Web | Ian |
| T11.6 | Web: administración de campus y usuarios | Web | Bryan |

**HU12.** Como estudiante, quiero que mis gastos solo los vea y edite yo.
| ID | Tarea técnica | Repo | Responsable |
|---|---|---|---|
| T12.1 | `ExpensePolicy` + `policy_scope` en el listado | Backend | Natalia |
| T12.2 | Saldo calculado (beca mensual − gastos del mes) y `GET /summary` con proyección | Backend | Ian |

## Épica E5 — Aplicación móvil (autenticación, navegación y flujos)

**HU13.** Como estudiante, quiero iniciar sesión desde mi teléfono y que mi sesión se guarde de forma segura.
| ID | Tarea técnica | Repo | Responsable |
|---|---|---|---|
| T13.1 | Proyecto Expo + React Navigation (stack + pestañas) | Móvil | Bryan |
| T13.2 | `tokenStorage` con `expo-secure-store` (Keychain/Keystore) | Móvil | Bryan |
| T13.3 | Cliente API: URL por `EXPO_PUBLIC_API_URL`, header Bearer, timeout, 401 → login | Móvil | Ian |
| T13.4 | Pantallas Login y Registro con errores por campo | Móvil | Natalia |

**HU14.** Como estudiante, quiero registrar desde el teléfono lo que como para controlar mi beca.
| ID | Tarea técnica | Repo | Responsable |
|---|---|---|---|
| T14.1 | Pantalla Inicio (consume `/summary`) | Móvil | Ian |
| T14.2 | Locales → Detalle con carta → "Lo comí" (`POST /expenses` con `menu_item_id`) | Móvil | Natalia |
| T14.3 | Mis gastos: listado, crear/editar (formulario), eliminar, confirmación y listado actualizado | Móvil | Ian |

**HU15.** Como estudiante, quiero ver los locales más cercanos a mí.
| ID | Tarea técnica | Repo | Responsable |
|---|---|---|---|
| T15.1 | `GET /restaurants?lat&lng` ordenado por Haversine con `distance_km` | Backend | Bryan |
| T15.2 | "Cerca de mí" con `expo-location` y manejo de permiso denegado | Móvil | Bryan |

**HU16.** Como comercio, quiero actualizar mi carta desde el teléfono.
| ID | Tarea técnica | Repo | Responsable |
|---|---|---|---|
| T16.1 | Pantallas Mis locales, Carta (disponible/agotado) y Formulario de plato | Móvil | Natalia |
| T16.2 | Pestañas distintas por rol (estudiante / comercio / admin) | Móvil | Bryan |

**HU17.** Como usuario, quiero entender qué pasó cuando algo falla.
| ID | Tarea técnica | Repo | Responsable |
|---|---|---|---|
| T17.1 | `ErrorView` (Reintentar / Volver), mensajes por código HTTP, aviso sin conexión (NetInfo) | Móvil | Ian |

## Épica E6 — Testing

**HU18.** Como equipo, queremos pruebas automáticas para evitar regresiones en permisos y en la app.
| ID | Tarea técnica | Repo | Responsable |
|---|---|---|---|
| T18.1 | Request specs de autorización (200/403/401) por endpoint | Backend | Natalia |
| T18.2 | Specs de políticas Pundit, modelos y servicios; migrar Minitest a RSpec | Backend | Ian |
| T18.3 | Swagger con roles y errores (rswag) | Backend | Bryan |
| T18.4 | Jest + RNTL: LoginScreen, cliente API, validaciones, ErrorView | Móvil | Natalia |
| T18.5 | Vitest + Testing Library en la web; CI en GitHub Actions | Web | Ian |

## Épica E7 — Documentación y entrega

| ID | Tarea técnica | Responsable |
|---|---|---|
| T19.1 | README: app móvil, variables, autenticación, matriz de permisos, tests, usuarios de prueba | Bryan (TL) |
| T19.2 | Video de demostración (3–5 min): flujo completo en móvil y comportamiento por rol | Todo el equipo |
| T19.3 | Capturas del flujo (login → listado → detalle → crear/editar → confirmación) y de carga/error | Todo el equipo |
