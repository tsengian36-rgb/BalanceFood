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
| API REST | [BalanceFood-Backend](https://github.com/tsengian36-rgb/BalanceFood-Backend) | Ruby 3.3.14 · Rails 8.1 (API) · PostgreSQL 16 · JWT · Pundit · Rack::Attack · RSpec · Swagger (rswag) |
| Aplicación web | [BalanceFood-Frontend](https://github.com/tsengian36-rgb/BalanceFood-Frontend) | React 18 · Vite 5 · React Router 7 · Vitest · ESLint |
| Aplicación móvil | [`mobile/`](mobile/) (este repositorio) · **APK 2.3.0** | React Native 0.88 · Expo SDK 58 · React Navigation 7 · Jest · ESLint |

## Arquitectura

```mermaid
flowchart LR
  subgraph Clientes
    W["Web · React + Vite<br/>websecondfood.frubilarz.cl"]
    M["App móvil · React Native (Expo)<br/>APK 2.3.0 · token en SecureStore"]
  end
  subgraph Servidor["Servidor del curso (Docker)"]
    RP["Proxy inverso<br/>HTTPS / TLS"]
    subgraph API["API Rails 8.1 · /api/v1"]
      C["Controladores<br/>(HTTP, strong params)"] --> PO["Políticas Pundit<br/>(rol y propietario)"]
      C --> Q["Query objects<br/>(RestaurantsQuery)"]
      C --> S["Servicios<br/>(resumen, recomendador)"]
      C --> SE["Serializadores<br/>(JSON + permisos)"]
      Q --> MO["Modelos + scopes"]
      S --> MO
    end
    DB[("PostgreSQL 16")]
  end
  W -- "HTTPS + JSON<br/>Bearer JWT" --> RP
  M -- "HTTPS + JSON<br/>Bearer JWT" --> RP
  RP --> C
  MO --> DB
```

- Web y móvil son dos interfaces del **mismo** backend y la **misma** base de datos: lo que se crea en
  una aparece en la otra.
- Las reglas de negocio viven solo en la API: saldo, presupuesto, proyección, distancia y permisos.
- Cada cliente centraliza sus llamadas en **un solo cliente HTTP**, `src/api/client.js`, que maneja
  la URL base, el token, los errores normalizados y el 401.

## Modelo de datos

```mermaid
erDiagram
  users ||--o{ expenses : registra
  users ||--o{ restaurants : "es dueño (comercio)"
  campuses ||--o{ restaurants : agrupa
  restaurants ||--o{ menu_items : "tiene en su carta"
  menu_items |o--o{ expenses : "origen del gasto"
  users {
    string email UK
    string role "student | merchant | admin"
    int monthly_allowance
  }
  restaurants {
    string name "único por campus"
    decimal latitude
    decimal longitude
  }
  menu_items {
    int price "CHECK > 0"
    bool available
  }
  expenses {
    int amount
    date spent_on
  }
  revoked_tokens {
    string jti UK "logout real de JWT"
  }
```

La base usa claves foráneas reales y restricciones `NOT NULL`, `UNIQUE` y `CHECK` (precio > 0, rol
válido, coordenadas en rango).

Tiene índices en las claves foráneas, en los campos de búsqueda y uno **parcial**
`menu_items (restaurant_id, price) WHERE available` para el precio más barato del catálogo (ver
[Performance](#calidad-performance-y-seguridad-tarea-3)). El detalle está en el README del backend.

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
| API | `bundle exec rspec` | 144 ejemplos (detalle abajo) |
| Web | `npm test` | 25 tests (Vitest + Testing Library) |
| Móvil | `cd mobile && npm test` | 39 tests (Jest + React Native Testing Library) |

Los 144 ejemplos de la API cubren:

- modelos, servicios, políticas Pundit y el query object;
- **autorización 200/403/401 por endpoint**;
- **23 endpoints sensibles con 401** sin token o con un token vencido, revocado o mal firmado;
- la regresión de performance;
- el flujo de auth, el límite de intentos y las specs de Swagger.

## CI/CD

| Repositorio | Pipeline (GitHub Actions, en **cada push y cada Pull Request**) |
|---|---|
| API · [`ci.yml`](https://github.com/tsengian36-rgb/BalanceFood-Backend/blob/main/.github/workflows/ci.yml) | Dependencias (bundler con caché) → **RuboCop** → **Brakeman + bundler-audit** → RSpec con PostgreSQL 16 → **build de la imagen Docker**, que debe arrancar y responder `/up` |
| Web · [`ci.yml`](https://github.com/tsengian36-rgb/BalanceFood-Frontend/blob/main/.github/workflows/ci.yml) | `npm ci` → **ESLint** → **npm audit** (producción, nivel alto) → Vitest → `vite build` (normal y demo) |
| Móvil · [`mobile.yml`](.github/workflows/mobile.yml) | `npm ci` → **ESLint** (config de Expo) → **npm audit** → Jest → `expo export` del bundle Android |

**Despliegue continuo:** al integrar en `main`, **Jenkins** construye las imágenes Docker de la API y
de la web y las publica en el servidor del curso:

1. pruebas dentro de `ruby:3.3.14-slim`;
2. `docker build`;
3. migraciones;
4. reemplazo del contenedor;
5. chequeo de salud en `/up`.

El detalle está en el `Jenkinsfile` y en la sección *Despliegue* del README de cada repositorio.

| Componente | URL de producción |
|---|---|
| API | https://apisecondfood.frubilarz.cl (Swagger en `/api-docs`) |
| Web | https://websecondfood.frubilarz.cl |
| Móvil | APK 2.3.0 conectada a la API de producción |

## Variables de entorno

| Componente | Variable | Para qué |
|---|---|---|
| API | `DATABASE_URL` (prod) · `DB_HOST`, `DB_USERNAME`, `DB_PASSWORD` (dev/test) | Conexión a PostgreSQL |
| API | `SECRET_KEY_BASE` | Firma de cookies y **JWT**; en producción viene del almacén de credenciales de Jenkins |
| API | `FRONTEND_ORIGIN` | Orígenes permitidos por CORS |
| API | `RAILS_LOG_LEVEL`, `RAILS_MAX_THREADS`, `PORT`, `WEB_CONCURRENCY` | Servidor (opcionales) |
| Web | `VITE_API_URL` | URL de la API (`VITE_DEMO_MODE=true` compila el modo demo) |
| Móvil | `EXPO_PUBLIC_API_URL` | URL de la API con la que se compila la APK |

Cada repositorio tiene un `.env.example` documentado. Los `.env` no se versionan.

## Calidad, performance y seguridad (Tarea 3)

| Tema | Documento | En una línea |
|---|---|---|
| Mejora arquitectónica | [MEJORA_ARQUITECTONICA.md](https://github.com/tsengian36-rgb/BalanceFood-Backend/blob/main/docs/MEJORA_ARQUITECTONICA.md) | *Query object* `RestaurantsQuery`: el controlador solo autoriza y serializa, y la consulta se prueba sola |
| Performance (Postman) | [PERFORMANCE.md](https://github.com/tsengian36-rgb/BalanceFood-Backend/blob/main/docs/PERFORMANCE.md) · [colección](https://github.com/tsengian36-rgb/BalanceFood-Backend/tree/main/docs/postman) | El catálogo dejaba de cargar 6.015 platos por petición: **128,9 → 17,0 ms (−87 %)** con 30 iteraciones |
| Seguridad | [SEGURIDAD.md](https://github.com/tsengian36-rgb/BalanceFood-Backend/blob/main/docs/SEGURIDAD.md) | Checklist de 7 puntos con evidencia; Rails 8.1.4.1 y Ruby 3.3.14 sin avisos de Brakeman ni bundler-audit |
| Tablero y flujo Git | [TABLERO_TAREA3.md](docs/TABLERO_TAREA3.md) | Épicas → historias → tareas, con responsable, estado y PR |

## Decisiones técnicas

| Decisión | Motivo |
|---|---|
| API única en Rails, con web y móvil como clientes | Una sola fuente de reglas de negocio y permisos; los datos se comparten entre web y móvil |
| JWT con `jti` y tabla `revoked_tokens` | El token sirve igual en web y móvil, y el logout lo invalida de verdad |
| Pundit en la API (los clientes solo ocultan botones) | La seguridad no depende de la interfaz; la API responde 401 o 403 |
| Query objects y servicios | Controladores delgados y lógica que se prueba sin HTTP |
| Precio más barato calculado en SQL, con índice parcial | Medido en Postman: −87 % en el catálogo |
| Presupuesto diario según días hábiles | La beca se usa en días de clases (`BusinessCalendar`) |
| Modo sin conexión en el móvil | En el campus la señal falla; los gastos se encolan y se sincronizan después |
| Modo demo en web y móvil | Respaldo para mostrar la app si el servidor no responde; **no reemplaza a producción** |
| Docker + Jenkins en el servidor del curso | Mismo artefacto probado en CI y desplegado; migraciones automáticas al arrancar |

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
- **Guion de la defensa de la Tarea 3 (18 minutos, 8 bloques):** [`docs/GUION_TAREA3.md`](docs/GUION_TAREA3.md).
- Modo demo (web y celular sin servidor) y narración del video que lo explica: [`docs/NARRACION_DEMO.md`](docs/NARRACION_DEMO.md).

## Documentación de la API

Swagger/OpenAPI generado con rswag en `/api-docs` (incluye roles, códigos 401/403/422 y esquemas).

## Gestión del proyecto

- Flujo del tablero: **BACKLOG → DESARROLLO → REVISIÓN → QA → PRODUCCIÓN**.
- Épicas, historias y tareas técnicas: Tarea 2 en [`docs/TABLERO_TAREA2.md`](docs/TABLERO_TAREA2.md) y Tarea 3 en [`docs/TABLERO_TAREA3.md`](docs/TABLERO_TAREA3.md).
- Flujo: **issue → rama → Pull Request con review → CI en verde → merge a `main` → deploy con Jenkins**.

| Etapa | Tech Lead | Software Engineers |
|---|---|---|
| Tarea 1 (Web) | Natalia Torres Flores | Bryan Avila Gatica · Ian Tseng Pereira |
| Tarea 2 (Móvil) | Bryan Avila Gatica | Ian Tseng Pereira · Natalia Torres Flores |
| Tarea 3 (Evolución) | Ian Tseng Pereira | Natalia Torres Flores · Bryan Avila Gatica |

## Uso de inteligencia artificial

Se mantiene la política de las tareas anteriores. Se usó IA (Claude) como apoyo para desarrollo,
pruebas, depuración, refactorización, documentación y optimización. Por ejemplo, ayudó a analizar los
logs y el `EXPLAIN ANALYZE` de la optimización del catálogo.

Todo cambio pasó por las pruebas automáticas y por el pipeline de CI antes de integrarse. Cada
integrante revisó, probó y es responsable del código que incorporó, y puede explicarlo y modificarlo.
