# Guion del video de demostración (3 a 5 minutos)

Requisito de la Tarea 2: *"flujo completo en móvil y comportamiento por rol"*. Grabar la pantalla del teléfono
(o emulador) con el APK y la API corriendo con los datos de `bin/rails db:seed`. Voz en off breve; tiempos aproximados.

**Antes de grabar:** API levantada (`bin/rails s -b 0.0.0.0` o la URL desplegada), app instalada, servidor configurado,
datos sembrados de nuevo (`bin/rails db:seed`) y modo avión desactivado.

| Tiempo | En pantalla | Qué decir |
|---|---|---|
| 0:00 – 0:15 | Ícono de BalanceFood y apertura de la app | "BalanceFood, app móvil en React Native que consume la misma API Rails de la web." |
| 0:15 – 0:35 | Login: tocar *Ingresar* vacío (errores por campo); *Servidor → Probar conexión* | "Validación en cada campo. La dirección de la API se configura sin recompilar." |
| 0:35 – 1:00 | Ingresar como `estudiante@balancefood.cl`. Inicio: saldo, hoy puedes gastar, proyección y alerta | "Todo esto lo calcula la API: saldo, presupuesto diario por días hábiles y proyección." |
| 1:00 – 1:20 | *¿Qué como hoy?* y cambiar de campus | "Platos que caben en el presupuesto de hoy, por campus." |
| 1:20 – 1:50 | *Locales* → *Cerca de mí* (permiso de ubicación) → distancias | "Característica móvil: GPS con expo-location; la API ordena por distancia." |
| 1:50 – 2:20 | Detalle de *Casino Don Lucho* → *Lo comí* → confirmar → aviso → *Ver mis gastos* | "Flujo completo: listado, detalle, crear y confirmación con el listado actualizado." |
| 2:20 – 2:45 | *Mis gastos* → tocar un gasto → cambiar el monto → *Guardar cambios* | "Editar: vuelve al listado con el aviso y el total recalculado." |
| 2:45 – 3:15 | Activar modo avión → *Nuevo gasto* → guardar → ver "Pendientes" → desactivar modo avión → se sincroniza | "Sin conexión el gasto queda en cola y se envía solo al volver internet." |
| 3:15 – 3:45 | Cerrar sesión. Ingresar como `comercio@balancefood.cl`: pestañas distintas → carta → editar precio → aviso | "Cada rol ve su app. El comercio administra solo la carta de sus locales." |
| 3:45 – 4:05 | *Catálogo* → *Sabor Vegano* (local ajeno): sin *Administrar carta* | "Un local ajeno no se puede editar; si se intentara, la API responde 403." |
| 4:05 – 4:30 | Ingresar como `admin@balancefood.cl`: *Gestionar* muestra todos los locales | "El administrador gestiona todos los locales; campus y roles, en la web." |
| 4:30 – 4:50 | (Opcional) Terminal: `bundle exec rspec spec/requests/authorization_spec.rb` y `cd mobile && npm test` | "Tests de autorización 200/403/401 y tests móviles con Jest." |

**Consejos:** resolución vertical 1080×2400 o la nativa del teléfono, sin notificaciones (modo No molestar),
y un corte entre bloques si algo falla en vez de repetir todo.
