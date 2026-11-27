# Mejoras a partir de las entrevistas

Se contrastó la propuesta de las entrevistas con el código. Se mantuvo la **demostración local**, tal como se acordó: no se activó un proveedor de IA, no se modificó la matriz y no se añadieron cuentas o postulaciones reales.

| Necesidad                         | Cambio aplicado                                                                                                                                    | Alcance                                                                                      |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Conservar el CV                   | Guardado inmediato de campos, selección y paso; continuación después de navegar o recargar                                                         | En el mismo navegador y origen                                                               |
| Editar experiencias durante el CV | Agregar, editar y eliminar desde el paso 3; una experiencia nueva queda seleccionada; confirmación antes de eliminar                               | Comparte las experiencias con la sección Experiencia                                         |
| Entender los campos del CV        | Ejemplos de perfil, campos e idiomas; explicación de Organización y ejemplos de logros                                                             | Los ejemplos deben adaptarse a experiencias reales                                           |
| Fotografía y plantilla            | Fotografía opcional, quitarla, dos plantillas; ambas opciones pasan al PDF                                                                         | La fotografía se reduce localmente; no se sube a un servidor                                 |
| Encontrar Ghost                   | Acceso en el menú, botón flotante en las pantallas y acciones de orientación por sección                                                           | Conversación conservada localmente                                                           |
| IA útil durante la preparación    | Orientación contextual para CV, experiencias, perfil, simulador, ofertas, foro, calendario y configuración                                         | Guías locales con reglas y plantillas; no se presentan como IA real                          |
| Resultados del simulador          | Fortalezas y mejoras por respuesta; indicios de contexto, acción, resultado y relación con requisitos; volver a la oferta o mejorar las respuestas | Los indicios son heurísticas transparentes, no una evaluación profesional                    |
| Más preguntas y adaptación        | Banco de 30 preguntas, variantes por área y habilidad, sesiones de 5 u 8 preguntas, selección opcional con explicación                             | Tecnología, Psicología, Investigación, Salud y Gestión                                       |
| No perder una entrevista          | Respuestas, pregunta activa y resultados conservados al recargar o navegar                                                                         | Historial sin duplicar una sesión al revisar sus respuestas                                  |
| Voz, cámara y ortografía          | Dictado opcional con transcripción editable, vista local de cámara, revisión ortográfica del navegador                                             | Compatibilidad y permisos dependen del navegador; no se graba ni se realiza una videollamada |
| Condiciones de las ofertas        | Horario, horas, funciones, días presenciales y condiciones pendientes indicadas                                                                    | Datos ficticios de demostración                                                              |
| Ofertas pertinentes               | Filtros combinados por carrera, área, habilidad y coincidencia; habilidades declaradas y pendientes; ejemplos para más carreras                    | Ocho ofertas ficticias; conseguir convocatorias reales sigue pendiente                       |
| Consultar dudas de una oferta     | Borrador de preguntas persistente y acción de copiar                                                                                               | No hay un empleador conectado ni envío de mensajes                                           |
| Registro, ingreso y demo          | Tres recorridos identificados, conservación del perfil y comprobación del correo local al retomar                                                  | No se valida identidad ni se guardan contraseñas                                             |
| Google institucional              | Explicación visible del requisito de una conexión institucional real                                                                               | Pendiente de autenticación y servidor de identidad; no se simuló una sesión de Google        |
| Visibilidad y ayuda del foro      | Aviso del alcance local y orientación para preguntar; acceso a Ghost                                                                               | Las otras personas son ejemplos y no reciben las publicaciones                               |
| Datos que no se guardan           | Aviso si falla el almacenamiento; trabajo conservado en memoria y exportación completa                                                             | El respaldo incluye CV, entrevista, Ghost, consultas y preferencias                          |
| Progreso de inicio                | Porcentaje derivado de los campos del perfil y ofertas ordenadas por coincidencias declaradas                                                      | No es una puntuación de empleabilidad                                                        |

## Conexión preparada a IA real

El modo por defecto es `local`. No realiza llamadas a modelos. La integración opcional utiliza un adaptador de cliente y `server/assistant.mjs`, con la clave exclusivamente en el servidor.

Para probarla en el futuro:

1. Copiar `.env.example` a `.env`.
2. Mantener `VITE_AI_MODE=local` hasta decidir activar el proveedor.
3. Configurar `OPENAI_API_KEY` y `OPENAI_MODEL` en el entorno del servidor.
4. Para activarla, usar `VITE_AI_MODE=connected`, iniciar `npm run dev:ai` y después `npm run dev`.
5. Abrir `http://localhost:5173`. Vite envía `/api` al servidor local del puerto 8787. Si se usa otro origen, ajustar `ASSISTANT_ALLOWED_ORIGIN`. El puerto del proxy y `ASSISTANT_PORT` deben coincidir.

La interfaz indica el modo. En modo conectado, antes de enviar se informa que se comparte la consulta, carrera, habilidades y texto elegido para revisión. No se envían automáticamente correo, teléfono, foto, todas las experiencias ni el CV completo. Se limita el historial compartido y el tamaño de la consulta. El servidor no registra consultas o claves y solicita `store: false` al proveedor. Si falla la conexión se muestra el error sin presentar una respuesta local como si hubiera sido generada por IA.

Este servidor se vincula a `127.0.0.1` y es una base para pruebas locales. Antes de exponerlo públicamente se necesitan autenticación, autorización, límites por usuario, política de datos y una configuración de despliegue. No debe publicarse una clave con prefijo `VITE_`.

Referencia de la integración: [OpenAI Responses API](https://developers.openai.com/api/reference/resources/responses/methods/create).

## Voz y cámara

El dictado usa [SpeechRecognition del navegador](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition); algunos navegadores envían el audio a un servicio de transcripción. La interfaz lo explica antes de activarlo. La cámara usa [getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) solo para una vista local sin audio ni grabación. Ambos se detienen al salir de la pregunta o cerrar el ensayo. Si faltan soporte o permisos se puede continuar por escrito.

Una videollamada con otra persona queda pendiente: requiere participantes, señalización, un servicio de llamadas y decisiones de privacidad. El ensayo local permite practicar sin presentar una videollamada ficticia como funcional.

## Verificación

- `npm test`: lógica de coincidencias, estructura de respuestas, variedad de preguntas y contrato del adaptador de IA con proveedor simulado.
- `npm run build`: TypeScript y compilación de producción.
- `npm run test:browser`: recorrido de las funciones anteriores.
- `npm run test:improvements`: regresiones específicas de CV, entrevista, ofertas, Ghost, respaldo, almacenamiento bloqueado y diseño móvil.

En entornos con Edge y sin Chromium de Playwright, usar la variable `PLAYWRIGHT_CHANNEL=msedge` al ejecutar los recorridos. Las pruebas de mejoras guardan las capturas actualizadas en `artifacts/mejoras-entrevistas/`.
