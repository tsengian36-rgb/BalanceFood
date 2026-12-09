# Tablero — Tarea 3 (Evolución, calidad y DevOps)

Jerarquía **Épica → Historia de usuario → Tarea técnica**. Columnas del tablero:

**BACKLOG → DESARROLLO → REVISIÓN → QA → PRODUCCIÓN**

- **Tech Lead de esta etapa** (tercera rotación de la Tarea 0): **Ian Tseng Pereira**, que además
  desarrolla.
- **Cada historia es un issue de GitHub** y se cierra con el Pull Request que la resuelve
  (`Closes #…`).
- **Estado al 9 de diciembre de 2026:**

  | Estado | Significado |
  |---|---|
  | **QA** | PR integrado en `main` con el CI en verde; falta confirmar el despliegue de Jenkins en el servidor del curso |
  | **PRODUCCIÓN** | Integrado en `main` y desplegado por Jenkins |

  Los PR [API #4](https://github.com/tsengian36-rgb/BalanceFood-Backend/pull/4),
  [Web #4](https://github.com/tsengian36-rgb/BalanceFood-Frontend/pull/4) y
  [Móvil #2](https://github.com/tsengian36-rgb/BalanceFood/pull/2) se integraron en `main` el 9 de
  diciembre y cerraron sus 11 issues. Las tareas siguen en QA porque a las 11:50 el servidor del
  curso respondía 502.

Repositorios:

| Abreviatura | Repositorio |
|---|---|
| **API** | [BalanceFood-Backend](https://github.com/tsengian36-rgb/BalanceFood-Backend) |
| **Web** | [BalanceFood-Frontend](https://github.com/tsengian36-rgb/BalanceFood-Frontend) |
| **Móvil** | [BalanceFood](https://github.com/tsengian36-rgb/BalanceFood) (`mobile/`) |

---

## Resumen

| Épica | Historias (issues) | PR | Estado |
|---|---|---|---|
| E8 — Arquitectura y calidad del código | HU20 ([API #5](https://github.com/tsengian36-rgb/BalanceFood-Backend/issues/5)) | [API #4](https://github.com/tsengian36-rgb/BalanceFood-Backend/pull/4) | QA |
| E9 — Performance de la API | HU21 ([API #6](https://github.com/tsengian36-rgb/BalanceFood-Backend/issues/6)) | [API #4](https://github.com/tsengian36-rgb/BalanceFood-Backend/pull/4) | QA |
| E10 — DevOps y CI/CD | HU22 ([API #7](https://github.com/tsengian36-rgb/BalanceFood-Backend/issues/7), [Web #5](https://github.com/tsengian36-rgb/BalanceFood-Frontend/issues/5), [Móvil #3](https://github.com/tsengian36-rgb/BalanceFood/issues/3)) y despliegue con Jenkins | [API #4](https://github.com/tsengian36-rgb/BalanceFood-Backend/pull/4), [Web #4](https://github.com/tsengian36-rgb/BalanceFood-Frontend/pull/4), [Móvil #2](https://github.com/tsengian36-rgb/BalanceFood/pull/2); Jenkins: [API #3](https://github.com/tsengian36-rgb/BalanceFood-Backend/pull/3), [Web #3](https://github.com/tsengian36-rgb/BalanceFood-Frontend/pull/3) | QA / PRODUCCIÓN |
| E11 — Seguridad | HU23 ([API #8](https://github.com/tsengian36-rgb/BalanceFood-Backend/issues/8), [Web #6](https://github.com/tsengian36-rgb/BalanceFood-Frontend/issues/6)) y HU24 ([API #9](https://github.com/tsengian36-rgb/BalanceFood-Backend/issues/9)) | [API #4](https://github.com/tsengian36-rgb/BalanceFood-Backend/pull/4), [Web #4](https://github.com/tsengian36-rgb/BalanceFood-Frontend/pull/4) | QA |
| E12 — Resiliencia y demo | HU25 ([Web #7](https://github.com/tsengian36-rgb/BalanceFood-Frontend/issues/7), [Móvil #4](https://github.com/tsengian36-rgb/BalanceFood/issues/4)) | [Web #4](https://github.com/tsengian36-rgb/BalanceFood-Frontend/pull/4), [Móvil #2](https://github.com/tsengian36-rgb/BalanceFood/pull/2) | QA |
| E13 — Documentación y entrega | HU26 ([Móvil #5](https://github.com/tsengian36-rgb/BalanceFood/issues/5)) | [Móvil #2](https://github.com/tsengian36-rgb/BalanceFood/pull/2) | QA |

---

## E8 — Arquitectura y calidad del código

**HU20.** Como equipo, queremos que la consulta del catálogo viva en un query object para mantenerla y
probarla sin pasar por HTTP. — Issue [API #5](https://github.com/tsengian36-rgb/BalanceFood-Backend/issues/5)

| ID | Tarea técnica | Repo | Responsable | Estado | PR / commit |
|---|---|---|---|---|---|
| T20.1 | Extraer `RestaurantsQuery`: filtros por campus, categoría, texto y cercanía | API | Ian | QA | #4 · `c327a2b` |
| T20.2 | Filtros con strong parameters (`RestaurantsQuery::FILTERS`) | API | Ian | QA | #4 · `c327a2b` |
| T20.3 | `mine` reutiliza la consulta partiendo del scope de Pundit | API | Ian | QA | #4 · `c327a2b` |
| T20.4 | Specs del query object (7 ejemplos) | API | Ian | QA | #4 · `c327a2b` |
| T20.5 | `docs/MEJORA_ARQUITECTONICA.md` | API | Ian | QA | #4 · `ae2f303` |

## E9 — Performance de la API

**HU21.** Como estudiante, quiero que el catálogo de locales cargue rápido aunque crezca la cantidad de
locales y platos. — Issue [API #6](https://github.com/tsengian36-rgb/BalanceFood-Backend/issues/6)

| ID | Tarea técnica | Repo | Responsable | Estado | PR / commit |
|---|---|---|---|---|---|
| T21.1 | Datos de carga (`perf:seed`) y colección de Postman en `docs/postman/` | API | Ian | QA | #4 · `02a6435` |
| T21.2 | Medición **antes**: 30 iteraciones; análisis con logs, objetos instanciados y `EXPLAIN ANALYZE` | API | Ian | QA | #4 · `ae2f303` |
| T21.3 | `with_cheapest_price` (`MIN` en SQL) + índice parcial `(restaurant_id, price) WHERE available` | API | Ian | QA | #4 · `c5805ed` |
| T21.4 | Medición **después**: catálogo 128,9 → 17,0 ms (−87 %) | API | Ian | QA | #4 · `ae2f303` |
| T21.5 | Spec de regresión: 0 platos instanciados en los listados | API | Ian | QA | #4 · `c5805ed` |
| T21.6 | `docs/PERFORMANCE.md` (Problema → Análisis → Solución → Resultado) | API | Ian | QA | #4 · `ae2f303` |

## E10 — DevOps y CI/CD

**HU22.** Como equipo, queremos que cada push y cada Pull Request pase automáticamente por lint,
seguridad, tests y build. — Issues [API #7](https://github.com/tsengian36-rgb/BalanceFood-Backend/issues/7) ·
[Web #5](https://github.com/tsengian36-rgb/BalanceFood-Frontend/issues/5) ·
[Móvil #3](https://github.com/tsengian36-rgb/BalanceFood/issues/3)

| ID | Tarea técnica | Repo | Responsable | Estado | PR / commit |
|---|---|---|---|---|---|
| T22.1 | RuboCop (rails-omakase) | API | Ian | QA | #4 · `35ba3d9` |
| T22.2 | Brakeman y bundler-audit | API | Ian | QA | #4 · `35ba3d9` |
| T22.3 | RSpec contra PostgreSQL 16 | API | Ian | QA | #4 · `35ba3d9` |
| T22.4 | Build de la imagen Docker que debe responder `/up` | API | Ian | QA | #4 · `35ba3d9` |
| T22.6 | ESLint 9 y `npm run lint` | Web | Ian | QA | #4 |
| T22.7 | `npm audit --omit=dev --audit-level=high` | Web | Ian | QA | #4 |
| T22.8 | Vitest + build de producción y demo | Web | Ian | QA | #4 |
| T22.10 | ESLint con `eslint-config-expo` | Móvil | Ian | QA | #2 |
| T22.11 | `npm audit` (corrige cross-spawn) | Móvil | Ian | QA | #2 |
| T22.12 | Jest + `expo export` del bundle Android | Móvil | Ian | QA | #2 |
| T22.14 | **Despliegue automático:** Jenkins + Docker en el servidor del curso (API y web) | API, Web | Ian | PRODUCCIÓN (integrado en `main`; el 9/12 a las 11:50 el servidor seguía respondiendo 502) | [API #3](https://github.com/tsengian36-rgb/BalanceFood-Backend/pull/3), [Web #3](https://github.com/tsengian36-rgb/BalanceFood-Frontend/pull/3) |

## E11 — Seguridad

**HU23.** Como responsable del sistema, quiero que no haya vulnerabilidades conocidas y que cada punto
del checklist tenga evidencia. — Issues [API #8](https://github.com/tsengian36-rgb/BalanceFood-Backend/issues/8) ·
[Web #6](https://github.com/tsengian36-rgb/BalanceFood-Frontend/issues/6)

| ID | Tarea técnica | Repo | Responsable | Estado | PR / commit |
|---|---|---|---|---|---|
| T23.1 | Rails 7.1.6 → **8.1.4.1** (bundler-audit: ~30 avisos → 0) | API | Ian | QA | #4 · `5e5fcb9` |
| T23.2 | Ruby 3.3.6 → **3.3.14** (Brakeman: CVE-2026-132825) | API | Ian | QA | #4 · `5e5fcb9` |
| T23.3 | El rol no se asigna en masa (signup y admin/users) | API | Ian | QA | #4 · `5e5fcb9` |
| T23.4 | `.env.example` y revisión de secretos en todo el historial | API | Ian | QA | #4 · `ba4261a` |
| T23.5 | Spec: 23 endpoints sensibles → 401 (sin token, vencido, revocado, mal firmado) | API | Ian | QA | #4 · `ba4261a` |
| T23.6 | `docs/SEGURIDAD.md` con la evidencia | API | Ian | QA | #4 · `ba4261a` |
| T23.7 | React Router 6.30 → **7.18.7** (open redirect, ReDoS) | Web | Ian | QA | #4 |

**HU24.** Como usuario, quiero que nadie pueda adivinar mi contraseña probando muchas veces, sin que se
bloquee a quienes comparten el Wi‑Fi. — Issue [API #9](https://github.com/tsengian36-rgb/BalanceFood-Backend/issues/9)

| ID | Tarea técnica | Repo | Responsable | Estado | PR / commit |
|---|---|---|---|---|---|
| T24.1 | Rack::Attack: límites por correo y por IP; IP real detrás del proxy | API | Ian | QA | #4 · `201626b` |
| T24.2 | Swagger: servidor de producción para "Try it out" | API | Ian | QA | #4 · `eaa75df` |

## E12 — Resiliencia y demo

**HU25.** Como estudiante, quiero entender qué pasa si el servidor no responde y poder reintentar sin
perder mi sesión. — Issues [Web #7](https://github.com/tsengian36-rgb/BalanceFood-Frontend/issues/7) ·
[Móvil #4](https://github.com/tsengian36-rgb/BalanceFood/issues/4)

| ID | Tarea técnica | Repo | Responsable | Estado | PR |
|---|---|---|---|---|---|
| T25.1 | Un 502 o la falta de red no cierran la sesión: aviso y **Reintentar** | Web | Ian | QA | #4 |
| T25.2 | Modo demo sin servidor, como respaldo | Web | Ian | QA | #4 |
| T25.4 | APK 2.3.0 conectada a `https://apisecondfood.frubilarz.cl` | Móvil | Ian | QA | #2 |
| T25.5 | 502/503/504 se tratan como "sin conexión": cola de gastos y reintento | Móvil | Ian | QA | #2 |
| T25.6 | Modo demo sin servidor en la app | Móvil | Ian | QA | #2 |

## E13 — Documentación y entrega

**HU26.** Como equipo, queremos documentar la evolución del producto para que cualquiera pueda
instalarlo, entenderlo y evaluarlo. — Issue [Móvil #5](https://github.com/tsengian36-rgb/BalanceFood/issues/5)

| ID | Tarea técnica | Repo | Responsable | Estado | PR |
|---|---|---|---|---|---|
| T26.1 | README final: diagramas, stack, datos, CI/CD, variables, despliegue y decisiones | Móvil, API, Web | Ian | QA | #2, API #4, Web #4 |
| T26.2 | Este tablero | Móvil | Ian | QA | #2 |
| T26.3 | Guion de la defensa de 18 minutos | Móvil | Ian | QA | #2 |

---

## Funcionalidades avanzadas (requisito 2)

Están disponibles en la API, la web y la app móvil.

| Funcionalidad | API | Web | Móvil |
|---|---|---|---|
| **Roles y permisos** (estudiante, comercio, admin; propiedad del recurso) | Pundit, 401/403 y `permissions` en el JSON | Menú y rutas por rol, botones según permisos, páginas 403 | Pestañas por rol, acciones según permisos |
| **Dashboard con métricas** (saldo, gasto por categoría, presupuesto diario, proyección y alerta de déficit) | `GET /summary` (`MonthlySummaryService`) | Panel del estudiante | Pantalla Inicio |
| **Búsqueda y filtrado avanzado** (campus, categoría, texto y cercanía por GPS) | `GET /restaurants?campus_id&category&q&lat&lng` (`RestaurantsQuery`) | Explorar locales con filtros | Locales con filtros y "Cerca de mí" |

## Recorrido de una historia (bloque 8 de la defensa)

Ejemplo con **HU21 — Performance del catálogo**:

1. **Issue:** [API #6](https://github.com/tsengian36-rgb/BalanceFood-Backend/issues/6), con la historia
   y sus tareas.
2. **Rama:** `ccr-a3ed4371-1ztfss`.
3. **Commits descriptivos:**
   - `02a6435`: datos de carga y colección;
   - `c5805ed`: optimización;
   - `ae2f303`: documentación y evidencia.
4. **Pull Request:** [API #4](https://github.com/tsengian36-rgb/BalanceFood-Backend/pull/4), con
   `Closes #6` y la explicación del cambio.
5. **CI en verde:** RuboCop, Brakeman, bundler-audit, RSpec y build Docker
   ([Actions](https://github.com/tsengian36-rgb/BalanceFood-Backend/actions?query=branch%3Accr-a3ed4371-1ztfss)).
6. **Code review:** revisión del diff en el PR (comentarios y aprobación) antes del merge.
7. **Merge a `main`:** cierra el issue #6 automáticamente.
8. **Producción:** Jenkins construye la imagen, migra (crea el índice nuevo) y redespliega en
   `apisecondfood.frubilarz.cl`, con chequeo de salud en `/up`.

## Qué cambió desde la Tarea 2

- **Calidad:**
  - query object para el catálogo;
  - ESLint en la web y en el móvil;
  - RuboCop en la API.
- **Performance:** catálogo −87 %, medido con Postman.
- **DevOps:**
  - CI completo (lint, seguridad, tests y build) en los tres repositorios, en cada push y PR;
  - despliegue automático con Jenkins + Docker.
- **Seguridad:**
  - Rails 8.1 y Ruby 3.3.14;
  - 0 avisos de Brakeman, bundler-audit y npm audit (producción);
  - rate limiting;
  - checklist con evidencia.
- **Resiliencia:**
  - la web y el móvil sobreviven a caídas del servidor;
  - modo demo como respaldo;
  - APK 2.3.0 contra la API publicada.
- **Pruebas:** 144 (API) + 25 (web) + 39 (móvil) = **208**.
