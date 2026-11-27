const general = [
  "Cuéntame sobre ti y por qué te interesa esta práctica.",
  "Describe un proyecto en el que resolviste un problema. ¿Cuál fue tu aporte?",
  "¿Cómo organizas tus tareas cuando tienes varias fechas de entrega?",
  "Cuéntame una situación en la que trabajaste en equipo.",
  "¿Qué te gustaría aprender durante tus prácticas?",
  "Describe una ocasión en la que recibiste una observación y cambiaste tu trabajo.",
  "¿Cómo pedirías ayuda si una tarea supera tus conocimientos actuales?",
  "Cuéntame cómo explicarías una idea de tu carrera a alguien de otra especialidad.",
  "¿Qué harías si detectas un error en una entrega del equipo?",
  "¿Qué preguntas le harías a la persona que supervisará tu práctica?",
];
const areas = {
  Tecnología: [
    "¿Cómo comprobarías que una solución de software funciona para sus usuarios?",
    "Describe cómo investigas un error y documentas la solución.",
    "¿Cómo protegerías los datos personales en un proyecto académico?",
    "¿Qué harías antes de integrar un cambio al trabajo de tu equipo?",
  ],
  Psicología: [
    "¿Cómo cuidarías la confidencialidad de la información durante tus prácticas?",
    "Describe cómo prepararías un taller psicoeducativo bajo supervisión.",
    "¿Cómo actuarías ante una situación que requiere apoyo de una persona profesional?",
    "¿Cómo adaptarías un material a personas con diferentes necesidades?",
  ],
  Investigación: [
    "¿Cómo documentarías un procedimiento para que otra persona pueda reproducirlo?",
    "¿Cómo revisarías la calidad de una fuente científica?",
    "¿Qué harías si encuentras datos que contradicen tu hipótesis?",
    "¿Cómo identificarías un riesgo de bioseguridad y a quién lo comunicarías?",
  ],
  Salud: [
    "¿Cómo explicarías una actividad de prevención con lenguaje sencillo?",
    "¿Cómo organizarías una campaña de educación en salud bajo supervisión?",
    "¿Qué harías para cuidar la privacidad en un registro de participantes?",
    "¿Cómo actuarías si una consulta está fuera de tus competencias?",
  ],
  Gestión: [
    "¿Cómo priorizarías tareas en un proyecto con recursos limitados?",
    "¿Cómo presentarías un indicador a una persona de otra área?",
    "Describe cómo organizarías un cronograma con entregas compartidas.",
    "¿Cómo adaptarías una comunicación para distintos públicos?",
  ],
};
export const questionBank = [
  ...general.map((text, i) => ({
    id: `general-${i}`,
    text,
    area: "General",
    kind: "text",
  })),
  ...Object.entries(areas).flatMap(([area, items]) =>
    items.map((text, i) => ({ id: `${area}-${i}`, text, area, kind: "text" })),
  ),
];
export function buildInterview(
  area,
  skills = [],
  seed = 0,
  count = 5,
  mixed = false,
) {
  const pool = questionBank.filter(
    (q) => q.area === "General" || q.area === area,
  );
  const rotate = (items, offset) => [
    ...items.slice(offset % items.length),
    ...items.slice(0, offset % items.length),
  ];
  const specific = rotate(
    pool.filter((q) => q.area === area),
    seed,
  );
  const common = rotate(
    pool.filter((q) => q.area === "General"),
    seed,
  );
  const selected = [common[0], ...specific.slice(0, 2), ...common.slice(1)]
    .filter(Boolean)
    .slice(0, count);
  if (skills.length && selected.length > 2)
    selected[2] = {
      id: `skill-${seed}`,
      area,
      kind: "text",
      text: `El puesto requiere ${skills[seed % skills.length]}. Cuenta una experiencia relacionada o explica cómo empezarías a aprender esta habilidad.`,
    };
  if (mixed)
    selected[selected.length - 1] = {
      id: "choice-feedback",
      area: "General",
      kind: "choice",
      text: "Te piden una tarea que todavía no sabes resolver. ¿Qué harías primero?",
      options: [
        "Afirmar que ya está resuelta.",
        "Aclarar el objetivo, revisar recursos y pedir orientación.",
        "Copiar un resultado sin verificarlo.",
      ],
      correct: "Aclarar el objetivo, revisar recursos y pedir orientación.",
      explanation:
        "Aclarar expectativas y pedir orientación permite aprender y cuidar la calidad del trabajo.",
    };
  return selected;
}
