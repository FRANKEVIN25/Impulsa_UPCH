import { normalize, reviewAnswer } from "./domain.mjs";
export function localGuidance(prompt, context = {}) {
  const text = normalize(prompt);
  const route = context.route || "";
  const skills = context.skills || [];
  const selected = context.selection || "";
  const topic = /cv|curriculum|perfil profesional|redact/.test(text)
    ? "cv"
    : /entrevista|simula|nervio|practicar|ensayar/.test(text)
      ? "interview"
      : /oferta|empleo|compatib|requisito|buscar practica/.test(text)
        ? "offers"
        : /habilidad|competencia|perfil/.test(text)
          ? "profile"
          : route.includes("/cv") || route.includes("experiencia")
            ? "cv"
            : route.includes("simulador")
              ? "interview"
              : route.includes("ofertas")
                ? "offers"
                : "general";
  if (/guard|progreso|datos/.test(text))
    return "Tus cambios se guardan en este navegador. El CV conserva sus campos y el paso activo, y la práctica conserva sus respuestas. En Configuración puedes exportar una copia completa. Si aparece un aviso de almacenamiento, exporta antes de cerrar. No hay sincronización entre dispositivos.";
  if (/foro|publica|ayuda|privacidad/.test(text) && route.includes("foro"))
    return "En esta demostración, las publicaciones y comentarios solo se guardan en tu navegador. Las otras personas y sus respuestas son ejemplos. Para pedir ayuda puedes crear un borrador en el foro o consultar Ayuda y soporte en Configuración; no se envía una consulta a la universidad.";
  if (
    /horario|presencial|funcion/.test(text) ||
    (/duda/.test(text) && route.includes("ofertas"))
  )
    return "Abre el detalle de la oferta: allí aparecen horario, funciones y días presenciales. Los campos pendientes se indican expresamente. Puedes preparar tus preguntas en «Consultar dudas» y copiar el borrador; estas ofertas de ejemplo no tienen un empleador conectado.";
  if (/revis|respuesta/.test(text) && selected) {
    const review = reviewAnswer(selected, skills);
    return `Revisión local de tu texto:\n${review.strengths.join("\n") || "Todavía no se reconocen señales claras de contexto, acción y resultado."}\n\nPara desarrollar:\n${review.improvements.join("\n") || review.tip}\n\nSon indicios por palabras y estructura; confirma que el ejemplo sea fiel a tu experiencia.`;
  }
  if (topic === "cv")
    return `Para tu CV${context.career ? ` de ${context.career}` : ""}, cuenta un ejemplo real con esta estructura:\n«En [curso o proyecto], me encargué de [acción concreta] usando [habilidad]. Conseguimos [resultado verificable] y aprendí [aprendizaje]».\n\n${skills.length ? `Puedes buscar ejemplos que demuestren ${skills.slice(0, 3).join(", ")}. ` : ""}Completa los corchetes con tu experiencia. Evita inventar logros. En el paso 3 puedes agregar y editar experiencias sin salir del CV.`;
  if (topic === "interview")
    return `Prepara un ejemplo con situación, tarea, acción y resultado. ${skills.length ? `Relaciona tu aporte con ${skills.slice(0, 2).join(" o ")} si corresponde a tu experiencia. ` : ""}Practica en voz alta; puedes escribir o usar el dictado opcional y revisar la transcripción. El resumen te ayuda a reconocer qué parte falta desarrollar; no determina tu capacidad profesional.`;
  if (topic === "offers")
    return `Compara primero carrera, horario y modalidad. La compatibilidad cuenta coincidencias entre tus habilidades y los requisitos: no es una probabilidad de contratación. ${skills.length ? `Tu perfil declara ${skills.join(", ")}. ` : "Agrega habilidades que puedas demostrar en Mi perfil. "}Revisa las habilidades pendientes y guarda una oferta para practicar una entrevista relacionada.`;
  if (topic === "profile")
    return `Elige habilidades que puedas demostrar con un curso, proyecto o experiencia. ${skills.length ? `Ahora declaras ${skills.join(", ")}. ` : "Todavía puedes agregar tus primeras competencias. "}Para cada habilidad, prepara un ejemplo de cómo la usaste. Completa tu disponibilidad para comparar los horarios de las ofertas; evita agregar competencias que aún no puedes demostrar.`;
  if (route.includes("calendario"))
    return "Antes de una entrevista, reserva tiempo para leer la oferta, revisar tu CV y preparar dos ejemplos. En el calendario puedes agregar un recordatorio local. Los eventos se guardan en este navegador; no se envían invitaciones ni avisos fuera de la aplicación.";
  return `Tu siguiente paso puede ser completar tu perfil${context.career ? ` de ${context.career}` : ""}, revisar una oferta y preparar un CV relacionado. Puedo darte una guía local sobre CV, entrevistas, habilidades, ofertas, calendario y foro. Esta demostración usa reglas y plantillas; la conexión a IA real está preparada, pero permanece desactivada.`;
}
