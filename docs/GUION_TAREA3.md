# Guion de la defensa · Tarea 3 (Evolución, calidad y DevOps)

**Formato:** 18 minutos de presentación con demo en vivo sobre el sistema desplegado, más 12 de
preguntas individuales.

**Presenta:** Ian Tseng Pereira, Tech Lead de la Tarea 3. El texto de cada lámina está también en las
notas del orador de la presentación en Canva,
[«BalanceFood · Defensa Tarea 3»](https://www.canva.com/d/htQoHvKxElbuSe1).

| # | Bloque | Láminas | Tiempo | Acumulado |
|---|---|---|---|---|
| 1 | Evolución del producto | 1–2 | 2:00 | 2:00 |
| 2 | Demo web en producción | 3 + navegador | 3:00 | 5:00 |
| 3 | Demo móvil contra la misma API | 4 + teléfono | 3:00 | 8:00 |
| 4 | Mejora arquitectónica | 5–6 | 3:00 | 11:00 |
| 5 | Performance con Postman | 7–8 | 3:00 | 14:00 |
| 6 | CI/CD | 9 + GitHub Actions | 2:00 | 16:00 |
| 7 | Seguridad | 10 | 1:00 | 17:00 |
| 8 | Git y tablero | 11 + GitHub | 1:00 | 18:00 |

---

## Antes de entrar (checklist, 10 minutos antes)

1. **Producción arriba.**
   - Abre https://apisecondfood.frubilarz.cl/up: debe responder 200.
   - Abre https://websecondfood.frubilarz.cl.
   - Si responden 502, avisa al profesor antes de empezar: Jenkins debe redesplegar `main`.
2. **Datos de prueba.** Si la base está vacía, ejecuta una vez en el servidor
   `docker exec secondfood-backend bin/rails db:seed`.
3. **Pestañas abiertas en el navegador, en este orden:**
   1. la presentación;
   2. la web de producción con la sesión cerrada;
   3. Postman con la colección `BalanceFood · Performance del catálogo` importada;
   4. GitHub Actions del backend (rama `main`, último run en verde);
   5. el PR [Backend #4](https://github.com/tsengian36-rgb/BalanceFood-Backend/pull/4);
   6. el issue [Backend #6](https://github.com/tsengian36-rgb/BalanceFood-Backend/issues/6).
4. **Teléfono.**
   - APK 2.3.0 instalada y con la sesión cerrada.
   - Pantalla duplicada en el proyector (scrcpy o la cámara de documentos).
   - Wi‑Fi o datos activos.
5. **Plan B si se cae la red:** el video de la demo (1:43) está en la lámina 13. La pauta descuenta 10
   puntos si se usa en lugar de la demo en vivo: **úsalo solo si falla la red.**

---

## Bloque 1 · Evolución del producto · 2:00

### Lámina 1 · Portada (0:20)

> Buenos días. Soy Ian Tseng Pereira, Tech Lead de esta tercera etapa, y les presento la evolución de
> BalanceFood: la plataforma web y móvil para que la beca de alimentación JUNAEB alcance hasta fin de
> mes.

### Lámina 2 · Qué cambió desde la Tarea 2 (1:40)

> En la Tarea 2 teníamos la app móvil, los roles y la autorización. En esta etapa el foco fue la
> calidad y el DevOps. Lo organicé en seis épicas, de la E8 a la E13, cada historia como un issue de
> GitHub ligado a su Pull Request.
>
> Lo que cambió es esto:
>
> - **Arquitectura:** el catálogo pasó a un *query object*.
> - **Performance:** el catálogo responde un 87 % más rápido, medido con Postman.
> - **CI:** los tres repositorios tienen lint, análisis de seguridad, pruebas y build en cada push y en
>   cada Pull Request, y Jenkins despliega automáticamente al integrar en `main`.
> - **Seguridad:** actualicé a Rails 8.1 y Ruby 3.3.14, y hoy Brakeman, bundler-audit y npm audit no
>   reportan vulnerabilidades.
> - **Resiliencia:** la web y la app ya no pierden la sesión cuando el servidor se reinicia.
>
> En total hay 208 pruebas automáticas.

---

## Bloque 2 · Demo web en producción · 3:00

### Lámina 3 · Guía de la demo web

Muestra la lámina **5 segundos** y cambia al navegador, a https://websecondfood.frubilarz.cl.

| Tiempo | Acción en vivo | Qué decir |
|---|---|---|
| 0:00 | Explorar locales sin sesión → filtra por **campus** y busca "casino" | "Primera funcionalidad avanzada: **búsqueda y filtrado**. Es el catálogo público, y los filtros los resuelve la API con el query object. En el teléfono se suma el orden por cercanía." |
| 0:35 | Ingresar como `estudiante@balancefood.cl` | "La sesión usa JWT." |
| 0:45 | **Panel**: saldo, gastado por categoría, presupuesto diario, proyección y alerta | "Segunda funcionalidad: el **dashboard con métricas**. El presupuesto diario se calcula con los días hábiles que quedan, y la proyección avisa si voy a terminar el mes en déficit." |
| 1:30 | Abrir un local → **«Lo comí hoy»** en un plato | "Este es el flujo principal: elijo un plato y registro el gasto. **Este gasto lo vamos a ver en el teléfono.**" |
| 2:00 | Cerrar sesión → entrar como `comercio@balancefood.cl` → Mis locales → Carta → **cambiar un precio** | "Tercera funcionalidad: **roles y permisos**. El comercio solo ve y edita sus locales." |
| 2:40 | (Opcional) como comercio, abrir `/admin/usuarios` → **página 403** | "La API decide: si no tengo permiso, responde 403." |

Si te atrasas, omite el 403.

---

## Bloque 3 · Demo móvil contra la misma API · 3:00

### Lámina 4 · Guía de la demo móvil

Cambia al teléfono. La APK está compilada contra `https://apisecondfood.frubilarz.cl`.

| Tiempo | Acción en vivo | Qué decir |
|---|---|---|
| 0:00 | Abrir la app e ingresar como estudiante | "La app móvil usa la **misma API de producción**: no hay otra base de datos." |
| 0:20 | Inicio: **el gasto registrado en la web ya está** y el saldo bajó | "**Web → móvil:** el gasto que registré hace un minuto en la web aparece aquí." |
| 0:50 | Locales → **"Cerca de mí"** con el GPS | "Lo que solo tiene el teléfono: ordena por distancia. La fórmula de Haversine la calcula PostgreSQL." |
| 1:20 | Abrir el local del comercio: **se ve el precio nuevo** | "El precio que cambió el comercio en la web ya está aquí." |
| 1:40 | Registrar un gasto nuevo desde el teléfono | "Ahora al revés: registro un gasto en el teléfono…" |
| 2:10 | Volver al navegador y recargar *Mis gastos* | "**Móvil → web:** …y aparece en la web. Las dos interfaces comparten los datos." |
| 2:40 | (Si sobra tiempo) Cuenta → cerrar sesión | "El token se guarda cifrado con SecureStore, y al cerrar sesión la API lo revoca." |

---

## Bloque 4 · Mejora arquitectónica · 3:00

### Lámina 5 · Problema y situación inicial (1:20)

> El endpoint más usado del sistema es el catálogo: lo llaman la web y la app, con filtros por campus,
> categoría y texto, y con orden por cercanía.
>
> Toda esa lógica de consulta estaba dentro del controlador, mezclada con la autorización y la
> serialización. Además, `index` y `mine` repetían la misma consulta. El controlador decidía cómo
> consultar la base de datos, y la única forma de probar los filtros era con peticiones HTTP
> completas.

### Lámina 6 · Solución, PR y beneficios (1:40)

> La solución fue extraer un *query object*, `RestaurantsQuery`: un objeto con una sola
> responsabilidad, armar la consulta del catálogo a partir de filtros y de un scope inicial.
>
> El controlador quedó en tres pasos: autorizar, consultar y serializar. "Mis locales" reutiliza la
> misma consulta partiendo del scope de Pundit, y los filtros entran por strong parameters.
>
> Está en el Pull Request 4 del backend, en el commit `c327a2b`.
>
> Los beneficios:
>
> - Siete pruebas nuevas que prueban la consulta sin HTTP.
> - La duplicación desapareció.
> - Gracias a este cambio, la optimización de performance que les muestro ahora fue **un cambio de una
>   línea** que llegó a los dos endpoints a la vez.

---

## Bloque 5 · Performance con Postman · 3:00

### Lámina 7 · Problema y análisis (1:20)

> Cada local del catálogo muestra su precio más barato. Para calcularlo, la API cargaba la carta
> completa de cada local.
>
> Medí con una colección de Postman sobre la misma imagen de producción, con 154 locales y 6.015
> platos. Los logs de Rails y las notificaciones de ActiveRecord muestran que una sola petición al
> catálogo instanciaba **6.171 objetos** y hacía **140 mil asignaciones de memoria** para devolver 154
> números. La base de datos tardaba 10 milisegundos; el resto, más de 110, se iba en Ruby.
> `EXPLAIN ANALYZE` lo confirma: un *Seq Scan* que traía las 6.015 filas en cada petición.

### Lámina 8 · Solución y resultado (1:40)

> La solución tiene dos partes. Primero, el mínimo se calcula en SQL con una subconsulta `MIN`.
> Segundo, agregué un índice parcial sobre `restaurant_id` y `price`, solo para los platos
> disponibles. Con eso, PostgreSQL resuelve cada local leyendo una sola entrada del índice.
>
> Ejecuté la colección en el Collection Runner, 30 iteraciones antes y 30 después:
>
> | Endpoint | Antes | Después | Mejora |
> |---|---:|---:|---:|
> | Catálogo | 129 ms | 17 ms | −87 % |
> | Cerca de mí | 136 ms | 25 ms | −81 % |
> | Mis locales | 137 ms | 26 ms | −81 % |
>
> Las respuestas son idénticas: las 360 aserciones pasan en las dos ejecuciones. Además, una prueba de
> regresión impide volver a cargar los platos.

Si da el tiempo, muestra Postman con la colección abierta (*Run collection*, Iterations = 30).

---

## Bloque 6 · CI/CD · 2:00

### Lámina 9 · Pipeline

Muestra la lámina 20 segundos y cambia a GitHub Actions, al último run en verde del backend. Despliega
los jobs.

> El pipeline corre en GitHub Actions en cada push y en cada Pull Request, en los tres repositorios.
> En la API:
>
> 1. instala las dependencias con caché;
> 2. corre RuboCop;
> 3. corre Brakeman y bundler-audit para la seguridad;
> 4. ejecuta RSpec contra PostgreSQL;
> 5. construye la imagen Docker de producción y verifica que arranque y responda `/up`.
>
> La web y la app hacen lo mismo con ESLint, npm audit, sus pruebas y el build.
>
> Aquí está la ejecución en verde.
>
> Y el despliegue es automático: al integrar en `main`, Jenkins prueba, construye la imagen, migra la
> base y reemplaza el contenedor en el servidor del curso, con chequeo de salud.

---

## Bloque 7 · Seguridad · 1:00

### Lámina 10 · Checklist con evidencia

> El checklist tiene siete puntos y cada uno tiene evidencia en `docs/SEGURIDAD.md`:
>
> - Revisé el historial completo de los tres repositorios: no hay secretos, y los `.env` están fuera de
>   Git, con un `.env.example` documentado.
> - La configuración va por variables de entorno.
> - Uso strong parameters y validaciones de modelo.
> - La autenticación es con JWT, con revocación al cerrar sesión.
> - La autorización es con Pundit, por rol y por propietario.
> - Una prueba recorre los 23 endpoints sensibles y exige 401 sin token, con token vencido, revocado o
>   mal firmado.
> - HTTPS forzado en producción.

---

## Bloque 8 · Git y tablero · 1:00

### Lámina 11 · Recorrido de una historia

Abre el issue [Backend #6](https://github.com/tsengian36-rgb/BalanceFood-Backend/issues/6) y luego el
[PR #4](https://github.com/tsengian36-rgb/BalanceFood-Backend/pull/4).

> Un ejemplo de punta a punta, la historia de performance:
>
> 1. Nace como el issue 6, con sus tareas técnicas.
> 2. Se trabaja en una rama.
> 3. Tiene commits descriptivos: la colección, la optimización y la documentación.
> 4. El Pull Request dice "Closes #6" y explica el cambio.
> 5. El CI queda en verde.
> 6. Viene la revisión.
> 7. Al hacer merge a `main` el issue se cierra solo, y Jenkins lo despliega a producción.
>
> El tablero completo, con responsable, estado y PR de cada tarea, está en `docs/TABLERO_TAREA3.md`.

### Lámina 12 · Cierre (si queda tiempo)

> En resumen: 208 pruebas, el catálogo un 87 % más rápido, cero vulnerabilidades conocidas y un
> pipeline que valida cada cambio. Muchas gracias.

---

## Preguntas individuales (12 minutos): respuestas cortas

- **¿Por qué un query object y no un scope o un service?**
  - Un scope sirve para un filtro reutilizable.
  - Aquí hay una combinación de filtros, un orden condicional y un scope inicial (Pundit), así que es
    lógica de *consulta*, no de negocio.
  - El query object la encapsula y se prueba sola.
  - Los services quedan para la lógica de negocio: el resumen y el recomendador.
- **¿Era un N+1?** No.
  - `includes` ya agrupaba en 3 consultas.
  - El problema era de procesamiento ineficiente: traer y construir 6.015 objetos para usar 154
    números.
  - Lo encontré con los logs (Allocations) y contando las instanciaciones de ActiveRecord.
- **¿Por qué un índice parcial?**
  - Solo los platos disponibles cuentan para el precio.
  - Así el índice es más chico y PostgreSQL hace un *Index Only Scan* (`Heap Fetches: 0`).
- **¿Cómo sabes que la respuesta no cambió?**
  - Comparé las cuatro respuestas JSON antes y después: son idénticas.
  - Las 360 aserciones de Postman pasan, y hay specs que comparan el cálculo SQL con el de memoria.
- **¿Qué hace Brakeman y qué hace bundler-audit?**
  - Brakeman analiza el código Rails, por ejemplo SQL injection o asignación masiva.
  - bundler-audit compara las gemas del `Gemfile.lock` con una base de vulnerabilidades conocidas.
- **¿Por qué subiste a Rails 8.1?**
  - Rails 7.1 quedó sin soporte y bundler-audit reportaba unas 30 vulnerabilidades.
  - Mantuve `load_defaults 7.1` para no cambiar el comportamiento, y las 144 pruebas siguieron en
    verde.
- **¿Cómo se despliega?**
  - Jenkins, al integrar en `main`: prueba en `ruby:3.3.14-slim`, construye la imagen Docker y reemplaza
    el contenedor.
  - El entrypoint corre `db:migrate`.
  - Hace un chequeo de salud en `/up`.
- **¿Dónde están los secretos de producción?** En el almacén de credenciales de Jenkins:
  `secondfood-database-url` y `secondfood-secret-key-base`. Nunca en el repositorio.
- **401 vs 403.**
  - 401: la API no sabe quién eres (sin token, o con un token vencido o revocado).
  - 403: sabe quién eres, pero Pundit no te da permiso.
- **¿Qué pasa si el servidor se cae en la demo?**
  - La web y la app no cierran la sesión ante un 502: avisan y ofrecen reintentar.
  - Como respaldo existe el modo demo, que no reemplaza a producción.
- **Uso de IA.**
  - Usé IA como apoyo para analizar, programar, probar y documentar.
  - Todo pasó por las pruebas y el CI, y puedo explicar y modificar cada cambio.
