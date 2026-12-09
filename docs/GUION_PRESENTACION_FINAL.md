# Guion de la presentación final · BalanceFood

Presentación individual de Ian Tseng Pereira. Formato: **10 minutos de exposición + 5 de preguntas**. Son 12 láminas y el guion dura 10:00 justos. La lámina 7 es el video de la demo (1:43), que no se puede acortar: si vas atrasado, resume la 8 o la 11. El mismo texto está en las notas del orador de la presentación en Canva.

**Antes de empezar:** la lámina 7 trae el video de la demo (1:43, sin sonido): haz clic en él para reproducirlo y narra encima con el texto de abajo. Ten abierta la página de la demo y GitHub con los repositorios por si en las preguntas piden verlo en vivo o revisar el código.

---

## 1. Tu saldo, una decisión diaria · 0:30

> Buenos días. Soy Ian Tseng Pereira y les presento BalanceFood, una aplicación web y móvil para que los estudiantes con beca de alimentación lleguen a fin de mes.

## 2. El saldo no responde la pregunta de hoy · 0:50

> Todos los días aparece la misma pregunta: ¿cuánto puedo gastar en almuerzo sin quedarme corto a fin de mes? La tarjeta de la beca, de Edenred o Pluxee, me dice que me quedan, por ejemplo, 28 mil pesos, pero no para cuántos almuerzos me alcanzan. Los precios de los locales del campus no están en ningún lado, y sin un presupuesto diario es fácil gastar de más al comienzo del mes.

## 3. BalanceFood convierte saldo en decisiones diarias · 0:50

> BalanceFood convierte ese saldo en decisiones diarias. Muestra los precios reales de cada local, calcula cuánto puedo gastar hoy y cómo llegaré a fin de mes, recomienda platos que caben en el presupuesto y registra mis gastos. En la web planifico y administro; en el teléfono decido y registro en el momento.

## 4. Tres roles. Una sola plataforma. · 0:45

> La plataforma tiene tres roles. El estudiante consulta su saldo, descubre locales y registra gastos. El comercio gestiona sus locales y su carta. Y el administrador supervisa la plataforma completa: campus, todos los locales y los roles de cada cuenta.

## 5. Dos interfaces. Un mismo núcleo. · 1:00

> Técnicamente son dos interfaces sobre un mismo núcleo. La web está hecha en React con Vite, y la app móvil en React Native con Expo. Las dos consumen la misma API REST en Rails 7, con JWT para la sesión, Pundit para los permisos y Swagger para la documentación, sobre PostgreSQL. Toda la lógica de negocio vive en la API: el saldo, la proyección y las distancias las calcula el backend, así la web y el teléfono siempre muestran lo mismo.

## 6. La web adapta cada vista al rol · 0:40

> Esta es la web. Cada rol tiene una experiencia distinta: el estudiante ve su saldo, cuánto puede gastar hoy y la proyección a fin de mes. Las rutas están protegidas por rol, y los errores aparecen junto a cada campo, nunca como un error técnico.

## 7. La demo, funcionando (video) · 1:45

*Haz clic en el video para reproducirlo. Dura 1:43 y no tiene sonido: los tiempos de abajo son los del video.*

> Ahora les muestro la demo funcionando: la web y la app móvil lado a lado, sin servidor.

| Video | Qué decir |
|---|---|
| 0:00 | La web a la izquierda y el celular a la derecha, con los mismos datos de ejemplo. |
| 0:06 | Entro a la web como estudiante: el panel calcula mi saldo, cuánto puedo gastar hoy y la proyección. |
| 0:14 | En el celular entro con la misma cuenta y veo el mismo saldo. |
| 0:21 | Registro un gasto desde el celular: empanada de pino, mil novecientos pesos. |
| 0:31 | Recargo la web y el gasto ya aparece: las dos apps comparten los datos. |
| 0:40 | Si envío el formulario vacío, cada campo explica qué falta. |
| 0:45 | Y si un estudiante entra a administración, recibe acceso denegado. |
| 0:51 | Como comercio, Casino Don Lucho abre su carta… |
| 1:00 | …y cambia el precio del menú del día a tres mil trescientos. |
| 1:07 | En el celular, el precio nuevo ya aparece. |
| 1:16 | El administrador gestiona usuarios y roles. |
| 1:24 | En la APK, el modo demo se activa en Cuenta, Servidor, y una franja amarilla lo indica. |
| 1:33 | Por dentro, las dos apps usan un solo cliente API: en modo demo responde un servidor simulado con las mismas rutas, permisos y validaciones que la API Rails. |

## 8. Funciones que solo tienen sentido en el teléfono · 0:50

> Aproveché lo que solo tiene el teléfono. Con el GPS, «Cerca de mí» ordena los locales por distancia; el cálculo lo hace PostgreSQL con la fórmula de Haversine. Y sin conexión, la app muestra los últimos datos guardados y los gastos nuevos quedan en una cola que se sincroniza sola cuando vuelve internet.

## 9. La API decide quién puede hacer qué · 1:00

> La seguridad la decide la API, no la interfaz. JWT autentica: el token se guarda cifrado en el teléfono y el logout lo revoca. Pundit autoriza: sin sesión la API responde 401 y sin permiso, 403. El comercio solo ve y edita sus locales, el administrador gestiona todos, y si un comercio intenta editar una carta ajena recibe acceso denegado.

## 10. Calidad construida desde el código · 0:50

> Para asegurar la calidad hay 192 pruebas automáticas: 128 en la API con RSpec, 39 en el móvil con Jest y 25 en la web con Vitest. Corren en GitHub Actions en cada Pull Request. Trabajé con ramas por funcionalidad, Pull Requests a main y una rama production, y la API está documentada con Swagger.

## 11. Del prototipo a una plataforma real · 0:45

> Del proyecto me llevo tres ideas. Primero, la API es un contrato: la web y el móvil evolucionan sobre la misma fuente de verdad. Segundo, los permisos se piensan desde el diseño: la seguridad no es una pantalla, vive en cada operación. Y el siguiente paso es un piloto con estudiantes, para medir el uso y mejorar la accesibilidad.

## 12. ¿Preguntas? · 0:15

> Eso es BalanceFood. Muchas gracias. ¿Preguntas?

---

## Preguntas (5 minutos)

Respuestas cortas en `docs/GUIA_DEFENSA.md` (sección *Preguntas probables*). Las más probables:

- **¿Diferencia entre 401 y 403?** 401: la API no sabe quién eres (sin token o token inválido). 403: sabe quién eres, pero no tienes permiso.
- **¿Dónde se guarda el token?** En `expo-secure-store` (Keychain o Keystore, cifrado). No en AsyncStorage, que es texto plano.
- **¿Ocultar el botón basta?** No: la API vuelve a verificar con Pundit, y un intento directo recibe 403.
- **¿Por qué la distancia se calcula en el backend?** Para que web y móvil usen la misma regla.
- **¿La demo usa la API real?** No: es un servidor simulado dentro de la app, con las mismas rutas, permisos y validaciones, y datos de ejemplo. En producción la web y la APK llaman a la API Rails publicada; la demo sirve para mostrar todo aunque el servidor no esté disponible.
- **¿Qué pasa sin internet?** Muestra los datos guardados con su fecha; los gastos quedan en cola y se envían al volver la red. La API los valida igual.
