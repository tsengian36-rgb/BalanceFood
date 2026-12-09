# Guion de la defensa · Tarea 2

Presentación individual de Ian Tseng Pereira. Formato: **15 minutos de presentación + 10 de preguntas**. Este guion dura unos 14 minutos y deja margen para la demo. El mismo texto está en las notas del orador de cada lámina.

**Antes de empezar:**

- API funcionando (Render o `bin/rails s -b 0.0.0.0`) con los datos de `bin/rails db:seed`.
- App instalada y con el servidor configurado; probar el login con `estudiante@balancefood.cl` / `Password123`.
- Editor abierto con `client.js`, `tokenStorage.js`, `RootNavigator.js` y `restaurant_policy.rb`.
- Una terminal en el backend y otra en `mobile/` para correr los tests.
- En las láminas, reemplazar **[N]** (Pull Requests) y **[enlace]** (video).

## 1. Portada · 0:20

> Buenos días. Soy Ian Tseng Pereira y presento BalanceFood, Tarea 2: una app móvil en React Native, con roles y autorización sobre la misma API Rails de la Tarea 1. Hice el trabajo de forma individual.

## 2. Contexto · 0:50

> El problema es simple: la beca JUNAEB, con Edenred o Pluxee, te dice cuánto saldo te queda, pero no cuánto cuesta comer hoy. Por eso muchos estudiantes gastan de más al comienzo del mes. BalanceFood tiene tres roles, que vienen de la Tarea 0: el estudiante, que ve precios reales y sabe cuánto puede gastar hoy; el comercio, que mantiene la carta de sus locales; y el administrador, que cuida el catálogo, los campus y los roles. La Tarea 2 pedía una segunda interfaz, la móvil, y que los roles los verifique la API.

## 3. Arquitectura · 0:50

> Hay una sola API y una sola base de datos, con dos interfaces: la web en React de la Tarea 1 y la app en React Native con Expo. Las dos consumen la misma API REST. No hice un backend nuevo para el móvil ni puse datos de prueba en el código: el saldo, la proyección y la distancia los calcula la API, y web y móvil usan el mismo token JWT. Los roles y la autorización los agregué en el backend de la Tarea 1.

## 4. Capturas del flujo · 2:00

*Hacer:* Demo en vivo con el APK o el emulador. Si algo falla, usa las capturas de la lámina o el video.

> Ahora el flujo de negocio en el teléfono. Ingreso como estudiante. Veo el listado de locales con precios reales, abro el detalle de Casino Don Lucho con su carta por categoría y registro un gasto, con «Lo comí» desde un plato o con «Nuevo gasto». Al guardar, la app vuelve al listado con el aviso «Gasto registrado» y el total actualizado. Si toco un gasto, lo edito: vuelve con «Gasto actualizado» y el total se recalcula. Son datos reales de la API: si abro la web, el gasto también está ahí.

## 5. Carga, errores y conexión · 1:00

> Cada estado tiene una respuesta clara, nunca un error técnico. Mientras carga hay un indicador y se puede deslizar para recargar. Si la API responde 422, el mensaje aparece bajo cada campo. Con 401 vuelve al login con «Tu sesión expiró», y con 403 dice «No tienes permisos» con un botón Volver. Sin red, muestra los últimos datos guardados con su fecha y un botón Reintentar.

## 6. Característica móvil: GPS · 0:45

> Como característica propia del teléfono usé el GPS. Con expo-location la app pide permiso, lee la ubicación y la envía a la API. La distancia la calcula PostgreSQL con la fórmula de Haversine, no el teléfono, así web y móvil usan la misma regla. «Cómo llegar» abre la app de mapas, y si se niega el permiso, aparece un aviso y la lista sigue funcionando.

## 7. Roles y autorización · 1:15

> La autorización la decide la API con Pundit. El rol se guarda en PostgreSQL, en la tabla de usuarios, y se creó con una migración. Hay dos tipos de restricción. Por rol: solo el administrador maneja campus y cambia roles, y no puede cambiar el suyo. Y por propiedad: un comercio solo edita sus propios locales y su carta, y cada usuario solo ve sus gastos. Sin sesión, la API responde 401; con sesión pero sin permiso, 403. Al registrarse se elige estudiante o comercio; el rol de administrador solo lo asigna otro administrador.

## 8. Interfaz según el rol · 0:45

> La interfaz refleja esos permisos. En el móvil cada rol tiene pestañas distintas, y en un local ajeno no aparecen los botones de editar. Pero eso es solo experiencia de usuario: la API envía los permisos de cada local y plato, y si alguien igual lo intenta, por ejemplo con curl, la API responde 403.

## 9. Código: cliente API · 0:45

*Hacer:* Abrir mobile/src/api/client.js en el editor.

> Ahora el código. Todas las pantallas pasan por una sola capa de servicios: client.js. Lee el token desde SecureStore y lo envía como Bearer. Si no hay conexión, lanza un error que permite reintentar. Y si la API responde 401, borra el token y avisa a AuthContext, que cierra la sesión y la app vuelve al login. La dirección de la API se puede cambiar desde la pantalla Servidor, sin recompilar.

## 10. Autenticación móvil · 0:45

*Hacer:* Abrir mobile/src/auth/tokenStorage.js.

> La autenticación son cinco pasos. El login devuelve un JWT de 24 horas con un identificador, el jti. Lo guardo con expo-secure-store, que lo cifra en el Keychain o el Keystore, nunca en texto plano. El cliente lo envía en cada petición. Con 401 se borra y vuelve al login. Y el logout guarda el jti en una lista de tokens revocados, así el token deja de servir aunque no haya expirado.

## 11. Navegación y errores · 0:45

*Hacer:* Abrir mobile/src/navigation/RootNavigator.js.

> En RootNavigator, TABS_BY_ROLE define las pestañas de cada rol, y si no hay usuario se muestran Login y Registro. Uso React Navigation 7: al guardar un formulario uso popTo, que vuelve al listado que ya existe y le pasa el mensaje de confirmación, en vez de apilar otra pantalla. La tabla resume qué muestra la app para cada código HTTP.

## 12. Código: Pundit · 0:45

*Hacer:* Abrir app/policies/restaurant_policy.rb en el backend.

> En Rails hay una política por recurso. En RestaurantPolicy, ver es público; crear lo puede el administrador o un comercio; y editar o eliminar, el administrador o el dueño. El método owner compara el dueño del local con el usuario. El controlador llama a authorize antes de modificar, y un solo rescue_from convierte el error de Pundit en un 403 en JSON. Está probado: comercio ajeno 403, dueño 200, sin token 401.

## 13. Modo sin conexión · 0:45

> Como puntaje adicional, la app funciona sin señal. Cuando hay red guarda una copia de los datos de cada pantalla, y sin red muestra esa copia con su fecha. Un gasto registrado sin red queda en una cola, y cuando vuelve internet se envía solo a la API. La API sigue validando todo: si rechaza un gasto, queda en la cola con el motivo.

## 14. Tablero y Git · 1:00

*Hacer:* Mostrar el tablero en Jira y la lista de Pull Requests en GitHub. Antes de presentar, reemplaza [N] por el número real.

> Organicé el trabajo en épicas, historias y tareas, con las columnas Backlog, Desarrollo, Revisión, QA y Producción. En esta entrega son cuatro épicas: roles y autorización, aplicación móvil, testing y entrega. Trabajé con una rama por funcionalidad, commits pequeños y un Pull Request por cada una, con los tests corriendo en GitHub Actions antes de unirlo.

## 15. Tests · 1:15

*Hacer:* Correr en vivo: bundle exec rspec spec/requests/authorization_spec.rb en el backend y npm test en la carpeta mobile.

> Hay 192 pruebas automáticas. En la API, 128 con RSpec: por endpoint pruebo el caso permitido, el 403 y el 401, además de políticas, modelos, servicios y Swagger. En el móvil, 39 con Jest: el login, el cliente API con token, 401, 403, 422 y sin red, las validaciones y la cola sin conexión y el modo demo. Y en la web, 25 con Vitest. Lo pedido era al menos dos endpoints con 403 y tres tests móviles. Lo muestro corriendo.

## 16. Entregables · 0:30

*Hacer:* Antes de presentar, reemplaza [enlace] por el link del video.

> En resumen, lo obligatorio está listo: la app con más de cuatro pantallas, los roles en la API, los tests, el README con la matriz de permisos y el video. Y como puntaje adicional: APK instalable, modo sin conexión, Swagger con roles, accesibilidad para lectores de pantalla y el GPS.

## 17. Cierre · 0:15

> Eso es BalanceFood. Puedo explicar o modificar cualquier parte del código en vivo. ¿Preguntas?

## Preguntas (10 minutos)

Respuestas cortas y ejercicios de modificación en vivo en `docs/GUIA_DEFENSA.md` (sección *Preguntas probables*).
