# Narración del video de demostración (Tarea 2)

Texto para leer en voz alta sobre el video `BalanceFood-video-demo-Tarea2.mp4` (3:22, con subtítulos en pantalla
y sin audio). Cada bloque empieza en el minuto indicado; los tiempos coinciden con el video.

**Cómo grabar la voz (unos 15 minutos):**

1. Abre el video en **CapCut** (gratis, en el teléfono o en el PC).
2. Toca **Audio → Voz en off** (o *Grabar*) y lee cada bloque cuando el video llegue a su tiempo. Si te equivocas,
   borra ese trozo y vuelve a grabarlo.
3. *(Opcional, para salir en cámara)* graba con la cámara frontal un clip leyendo el bloque de la portada y agrégalo al
   inicio, o como recuadro en una esquina (*Superposición*).
4. Exporta en 1080p.

Lee con calma: cada bloque cabe en su tiempo a ritmo normal. Si un bloque se te alarga, sáltate la última frase.

---

**0:00 · Portada**
> Hola, somos el equipo de BalanceFood. Este es el video de la Tarea 2: nuestra app móvil con roles y autorización.

**0:07 · Inicio de sesión**
> La app móvil usa la misma API Rails que la web. Si intento ingresar sin datos, cada campo muestra su error, sin
> llamar a la API.

**0:18 · Estudiante: panel del mes**
> Entro como estudiante. La API me entrega un token JWT que la app guarda cifrado en el teléfono. En el inicio veo el
> saldo de la beca, cuánto puedo gastar hoy, la proyección a fin de mes y una alerta. Todo esto lo calcula la API.

**0:38 · ¿Qué como hoy?**
> En "¿Qué como hoy?" la app recomienda platos que caben en mi presupuesto de hoy, y puedo filtrarlos por campus.

**0:50 · Locales y GPS**
> En Locales veo el catálogo con precios reales. Con "Cerca de mí" la app usa el GPS del teléfono y la API ordena los
> locales por distancia. Al abrir uno veo su carta por categoría y el botón "Cómo llegar".

**1:12 · Gastos: errores, crear y editar**
> En Mis gastos está el listado del mes. Si intento guardar un gasto vacío, la API responde con error y la app lo
> muestra junto a cada campo, no como un error técnico. Ahora registro un almuerzo de 3.200 pesos: vuelvo al listado con
> la confirmación y el total actualizado. También puedo editarlo: lo cambio a 3.500 y el total se recalcula.

**1:44 · Sin conexión**
> Ahora simulamos que el teléfono pierde internet. Registro un café y queda en cola como pendiente, mientras la app
> muestra los últimos datos guardados. Cuando vuelve la conexión, la cola se envía a la API y el gasto aparece en el
> listado.

**2:09 · Mi cuenta**
> En Mi cuenta están mi rol, el monto de la beca y el cierre de sesión.

**2:15 · Rol comercio**
> Ahora el rol comercio. Entro con su cuenta y las pestañas cambian: solo veo los locales de los que soy dueño.

**2:28 · Carta del comercio**
> En la carta de mi local puedo marcar platos como disponibles, editarlos o eliminarlos. Cambio el precio del menú del
> día y aparece la confirmación con la carta actualizada.

**2:45 · Local ajeno**
> En un local de otro comercio no hay botones de edición: la API respondería 403.

**2:53 · Rol administrador**
> Por último, el rol administrador. Entro con su cuenta y veo los locales de todos los comercios. Puedo administrar la
> carta de cualquier local, incluso uno que no es mío.

**3:13 · Cierre**
> En resumen: la app usa la API real, guarda el token de forma segura, respeta los tres roles verificados en la API,
> usa el GPS, funciona sin conexión y se instala como APK. ¡Gracias!
