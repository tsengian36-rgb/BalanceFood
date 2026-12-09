# Narración del video «Cómo funciona la demo de BalanceFood»

Video de 2:30 (1920×1080, con subtítulos y sin voz) para leer en voz alta mientras se reproduce, o para grabar la voz encima.
Presenta: **Ian Tseng Pereira**. Unas 2,5 palabras por segundo: cada bloque cabe en su escena leyendo con calma.

| Tiempo | Pantalla | Qué decir |
|---|---|---|
| 0:00 | Portada | Hola, soy Ian Tseng Pereira. Les muestro cómo funciona la demo de BalanceFood. |
| 0:06 | Página de demo | Es una sola página: a la izquierda la aplicación web y a la derecha la app móvil, funcionando sin servidor. |
| 0:13 | Dispositivos | Arriba están las cuentas de prueba, una por rol, y un botón para reiniciar los datos. |
| 0:19 | Web, estudiante | Entro a la web como estudiante. El panel muestra el saldo de la beca, cuánto puedo gastar hoy y la proyección a fin de mes. |
| 0:27 | Celular, estudiante | En el celular entro con la misma cuenta y veo el mismo saldo, porque las dos apps usan el mismo servidor simulado. |
| 0:34 | Celular, nuevo gasto | Registro un gasto desde el celular: empanada de pino, mil novecientos pesos. La app confirma y suma el total del mes. |
| 0:44 | Web, mis gastos | Recargo la web y el gasto ya aparece en el historial. Las dos apps leen los mismos datos. |
| 0:54 | Web, errores | Si envío el formulario vacío, cada campo explica qué falta, igual que la API. |
| 0:59 | Web, 403 | Y si un estudiante intenta entrar a administración, recibe acceso denegado. |
| 1:05 | Web, comercio | Ahora entro como comercio. Casino Don Lucho ve solo sus locales y abre su carta. |
| 1:16 | Web, precio | Cambio el precio del menú del día de tres mil doscientos a tres mil trescientos. |
| 1:23 | Celular, local | En el celular, en Casino Don Lucho, el menú del día ya muestra el precio nuevo. |
| 1:32 | Web, admin | Como administrador veo todos los usuarios y puedo cambiar su rol. También gestiono campus y locales. |
| 1:44 | Celular, servidor | En la APK, el modo demo se activa o se reinicia en Cuenta, Servidor. Una franja amarilla avisa que está activo. |
| 1:54 | Cómo funciona | ¿Cómo funciona? Las dos apps hablan con la API por un solo archivo. En modo demo, ese archivo no sale a internet: responde un servidor simulado con las mismas rutas, permisos y validaciones. |
| 2:04 | APK | Lo comparé con la API real en treinta endpoints y responde igual. La APK ofrece este modo si el servidor no responde. |
| 2:13 | Reiniciar | Al final, reiniciar deja todo como al principio, listo para la siguiente demostración. |
| 2:21 | Cierre | Eso es BalanceFood en modo demo. Muchas gracias. |

## Si preguntan

- **¿Los datos son reales?** Son de ejemplo: 5 usuarios, 2 campus, 4 locales y 15 productos. Se guardan solo en el navegador o en el teléfono.
- **¿Entonces no usa la API?** En producción sí: la web y la APK llaman a la API Rails publicada. El modo demo es para mostrar la app sin depender del servidor o de internet.
- **¿Cómo sabes que se comporta igual?** El servidor simulado aplica los mismos roles (401/403), validaciones (422) y cálculos. Se comparó la forma del JSON de 30 endpoints contra la API real, y tiene sus propios tests en la web y el móvil.
- **¿Cómo se comparten los datos entre la web y el celular?** En la página de demo las dos apps están en el mismo sitio y usan la misma clave de almacenamiento (`balancefood_demo_db`). En un teléfono real, la APK guarda sus propios datos.
