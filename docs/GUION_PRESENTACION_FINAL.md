# Guion de la presentación final · BalanceFood

Presentación individual de Ian Tseng Pereira. Formato: **10 minutos de exposición + 5 de preguntas**. Son 12 láminas y
el guion dura 10:00 justos; si vas atrasado, acorta la lámina 7 (la demo).

**Antes de empezar:** ten abierta la app (o el video de 3:22) para la lámina 7, y GitHub con los repositorios por si
preguntan por el código.

---

## 1. BalanceFood · 0:30

> Buenos días. Soy Ian Tseng Pereira y les presento BalanceFood, una aplicación web y móvil para que los estudiantes
> con beca de alimentación lleguen a fin de mes.

## 2. El problema · 0:50

> La tarjeta de la beca, de Edenred o Pluxee, te dice cuánto saldo te queda, pero no cuánto cuesta comer hoy. Los
> precios de los locales del campus no están en ningún lado, y sin un presupuesto diario es muy fácil gastar de más al
> comienzo del mes. El resultado: a fin de mes el saldo no alcanza para almorzar.

## 3. La solución · 0:50

> BalanceFood convierte el saldo de la beca en decisiones diarias. Muestra los precios reales de cada local, por campus
> o por cercanía; calcula cuánto puedo gastar hoy y cómo llegaré a fin de mes; recomienda platos que caben en el
> presupuesto con «¿Qué como hoy?»; y registra mis gastos, con una alerta cuando el saldo está crítico.

## 4. Tres roles · 0:45

> La plataforma tiene tres roles. El estudiante consulta precios, registra gastos y sigue su presupuesto. El comercio
> publica y actualiza la carta de sus propios locales. Y el administrador gestiona los campus, todos los locales y los
> roles de cada cuenta. Cada uno ve y puede hacer solo lo que le corresponde.

## 5. Arquitectura · 1:00

> Técnicamente son dos interfaces sobre una sola API. La web está hecha en React con Vite, y la app móvil en React
> Native con Expo. Las dos consumen la misma API REST en Rails 7, que usa JWT para la sesión, Pundit para los permisos
> y Swagger para la documentación, sobre PostgreSQL. La clave es que toda la lógica de negocio vive en la API: el saldo,
> la proyección y las distancias los calcula el backend, así la web y el teléfono siempre muestran lo mismo.

## 6. La web · 0:45

> Esta es la web. Cada rol tiene vistas distintas: el estudiante ve su panel del mes, el recomendador y sus gastos. Las
> rutas están protegidas por rol, y cuando algo falla, el error aparece junto al campo correspondiente, nunca como un
> error técnico.

## 7. La app móvil · 1:30

*Muestra la app en vivo o un trozo del video.*

> Y esta es la app móvil, que consume la misma API. El flujo completo es: inicio sesión, veo el panel con mi saldo y
> cuánto puedo gastar hoy, busco un local, y registro un gasto. Al guardar, vuelvo al listado con la confirmación y el
> total actualizado; también puedo editarlo. Si entro como comercio o administrador, las pestañas cambian según el rol.

## 8. Lo propio del teléfono · 1:00

> Aproveché lo que solo tiene el teléfono. Con el GPS, «Cerca de mí» ordena los locales por distancia; el cálculo lo
> hace PostgreSQL con la fórmula de Haversine. Sin conexión, la app muestra los últimos datos guardados y los gastos
> nuevos quedan en una cola que se sincroniza sola cuando vuelve internet. Y la app se instala como APK en Android.

## 9. Seguridad y autorización · 1:00

> La seguridad la decide la API, no la interfaz. El token JWT se guarda cifrado en el teléfono y el logout lo revoca en
> el servidor. Con Pundit, la API responde 401 si no hay sesión y 403 si no hay permiso. Hay restricción por rol, por
> ejemplo solo el administrador maneja campus, y por propiedad: un comercio solo puede editar sus propios locales. Aquí
> se ve: si un comercio intenta editar una carta ajena, recibe acceso denegado.

## 10. Calidad y proceso · 0:50

> Para asegurar la calidad hay 169 pruebas automáticas: 125 en la API con RSpec, 26 en el móvil con Jest y 18 en la web
> con Vitest. Corren en GitHub Actions en cada Pull Request. Trabajé con ramas por funcionalidad, Pull Requests a main y
> una rama production, y la API está documentada con Swagger.

## 11. Aprendizajes y próximos pasos · 0:45

> Me llevo dos aprendizajes: una API bien diseñada permite sumar interfaces sin duplicar lógica, y la autorización
> siempre se valida en el servidor, no solo escondiendo botones. Como próximos pasos: despliegue continuo con Jenkins y
> Docker, notificaciones cuando el saldo esté bajo y sumar más campus.

## 12. ¡Gracias! · 0:15

> Eso es BalanceFood. Muchas gracias. ¿Preguntas?

---

## Preguntas (5 minutos)

Respuestas cortas en `docs/GUIA_DEFENSA.md` (sección *Preguntas probables*). Las más probables:

- **¿Diferencia entre 401 y 403?** 401: la API no sabe quién eres (sin token o token inválido). 403: sabe quién eres,
  pero no tienes permiso.
- **¿Dónde se guarda el token?** En `expo-secure-store` (Keychain o Keystore, cifrado). No en AsyncStorage, que es
  texto plano.
- **¿Ocultar el botón basta?** No: la API vuelve a verificar con Pundit, y un intento directo recibe 403.
- **¿Por qué la distancia se calcula en el backend?** Para que web y móvil usen la misma regla.
- **¿Qué pasa sin internet?** Muestra los datos guardados con su fecha; los gastos quedan en cola y se envían al volver
  la red. La API los valida igual.
