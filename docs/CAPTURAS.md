# Capturas del flujo

Capturas de la app móvil y de la web funcionando contra la API real (Rails + PostgreSQL con los datos de `db:seed`).
Las de la app móvil se generaron ejecutando el **mismo código** de `mobile/` en tamaño de teléfono (Pixel 7);
para la defensa conviene complementarlas con capturas tomadas en el teléfono o emulador con el APK.

## App móvil — flujo completo del estudiante

| # | Pantalla | Qué demuestra |
|---|---|---|
| 1 | ![](capturas/movil/01-login.jpg) | Inicio de sesión y servidor configurado |
| 2 | ![](capturas/movil/02-login-errores-por-campo.jpg) | Validación: errores junto a cada campo |
| 3 | ![](capturas/movil/03-servidor-probar-conexion.jpg) | Dirección de la API configurable y prueba de conexión |
| 4 | ![](capturas/movil/04-cargando.jpg) | **Estado de carga** |
| 5 | ![](capturas/movil/05-inicio-panel.jpg) | Panel: saldo, presupuesto diario, proyección y alerta (calculados por la API) |
| 6 | ![](capturas/movil/06-que-como-hoy.jpg) | ¿Qué como hoy? (recomendador por campus) |
| 7 | ![](capturas/movil/07-locales.jpg) | **Listado** de locales |
| 8 | ![](capturas/movil/08-locales-cerca-de-mi-gps.jpg) | **Característica móvil:** locales ordenados por distancia con GPS |
| 9 | ![](capturas/movil/09-detalle-local-carta.jpg) | **Detalle** del local con su carta y "Lo comí" |
| 10 | ![](capturas/movil/10-gastos-listado.jpg) | Listado de gastos del mes |
| 11 | ![](capturas/movil/11-gasto-errores-422-locales.jpg) | **Error de validación** por campo al crear |
| 12 | ![](capturas/movil/12-gasto-creado-confirmacion.jpg) | **Crear → confirmación → listado actualizado** |
| 13 | ![](capturas/movil/13-gasto-editar.jpg) | **Editar** |
| 14 | ![](capturas/movil/14-gasto-actualizado-listado.jpg) | Confirmación de edición y listado actualizado |
| 15 | ![](capturas/movil/15-sin-conexion-gasto-en-cola.jpg) | **Sin conexión:** el gasto queda en cola |
| 16 | ![](capturas/movil/16-sin-conexion-datos-guardados.jpg) | Sin conexión: aviso y datos guardados |
| 17 | ![](capturas/movil/17-conexion-recuperada-sincronizado.jpg) | Conexión recuperada: la cola se sincroniza sola |
| 18 | ![](capturas/movil/18-cuenta.jpg) | Cuenta: rol, monto de beca, servidor y cierre de sesión |

## App móvil — comportamiento por rol

| # | Pantalla | Qué demuestra |
|---|---|---|
| 19 | ![](capturas/movil/19-comercio-mis-locales.jpg) | Comercio: pestañas distintas, solo sus locales |
| 20 | ![](capturas/movil/20-comercio-carta.jpg) | Carta de su local: disponible/agotado, editar, eliminar |
| 21 | ![](capturas/movil/21-comercio-editar-plato.jpg) | Editar plato |
| 22 | ![](capturas/movil/22-comercio-plato-actualizado.jpg) | Confirmación y carta actualizada |
| 23 | ![](capturas/movil/23-comercio-local-ajeno-sin-edicion.jpg) | Local de otro comercio: **sin botones de edición** (la API respondería 403) |
| 24 | ![](capturas/movil/24-admin-gestionar-todos.jpg) | Administrador: gestiona **todos** los locales |

## Web — comportamiento por rol

| Pantalla | Qué demuestra |
|---|---|
| ![](capturas/web/01-publico-explorar.jpg) | Catálogo público (sin sesión) |
| ![](capturas/web/02-publico-detalle.jpg) | Carta pública de un local |
| ![](capturas/web/03-estudiante-panel.jpg) | Panel del estudiante |
| ![](capturas/web/04-estudiante-recomendador.jpg) | Recomendador |
| ![](capturas/web/05-estudiante-gastos.jpg) | CRUD de gastos |
| ![](capturas/web/06-estudiante-acceso-denegado.jpg) | Estudiante en `/admin/campus` → **Acceso denegado** |
| ![](capturas/web/07-comercio-mis-locales.jpg) | Comercio: sus locales |
| ![](capturas/web/08-comercio-carta.jpg) | Comercio: gestor de carta |
| ![](capturas/web/09-comercio2-carta-ajena-403.jpg) | Otro comercio intenta la carta ajena → **403** |
| ![](capturas/web/10-admin-campus.jpg) | Administrador: CRUD de campus |
| ![](capturas/web/11-admin-usuarios.jpg) | Administrador: cambio de roles |
