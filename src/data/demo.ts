export const initialProfile = {
  name: "Ángel Deker",
  email: "angel.deker@upch.pe",
  career: "Ingeniería Informática",
  cycle: "8.° ciclo",
  phone: "+51 963 852 741",
  location: "Lima, Perú",
  about:
    "Estudiante de Ingeniería Informática con interés en desarrollo de software y análisis de datos. Me motiva aprender, colaborar y transformar ideas en soluciones útiles.",
  skills: ["Python", "SQL", "Trabajo en equipo", "Comunicación"],
  availability: "Medio tiempo",
  modality: "Híbrido",
};
const technologyJobs = [
  {
    id: 1,
    title: "Practicante de desarrollo de software",
    company: "Alicorp",
    logo: "4fd6d.png",
    mode: "Híbrido",
    location: "Lima",
    age: "Hace 2 días",
    cycle: 6,
    skills: ["Python", "SQL", "Git"],
    description:
      "Participa en el desarrollo y mantenimiento de aplicaciones internas. Colabora con un equipo ágil y convierte necesidades de negocio en soluciones digitales.",
  },
  {
    id: 2,
    title: "Practicante de Ciberseguridad",
    company: "NTT DATA Perú",
    logo: "a5e7c.png",
    mode: "Remoto",
    location: "Lima",
    age: "Hace 3 días",
    cycle: 7,
    skills: ["Redes", "Linux", "Comunicación"],
    description:
      "Apoya en el monitoreo de alertas, documentación de incidentes y revisión de buenas prácticas de seguridad.",
  },
  {
    id: 3,
    title: "Practicante de Analítica de Datos",
    company: "Entel Perú",
    logo: "bac51.png",
    mode: "Híbrido",
    location: "Lima",
    age: "Hace un día",
    cycle: 8,
    skills: ["SQL", "Python", "Power BI"],
    description:
      "Transforma datos en información útil. Apoya en la creación de reportes, limpieza de datos y seguimiento de indicadores.",
  },
  {
    id: 4,
    title: "Practicante de innovación digital",
    company: "Alicorp",
    logo: "4fd6d.png",
    mode: "Presencial",
    location: "Callao",
    age: "Hoy",
    cycle: 6,
    skills: ["Comunicación", "Design Thinking", "Excel"],
    description:
      "Colabora en la investigación y validación de propuestas de innovación junto a un equipo multidisciplinario.",
  },
];
export const jobs = [
  ...technologyJobs.map((job) => ({
    ...job,
    area: "Tecnología",
    careers: ["Ingeniería Informática", "Ingeniería de Sistemas"],
    schedule: "Lunes a viernes · 9:00 a 15:00 · 30 h semanales",
    onsiteDays:
      job.mode === "Híbrido"
        ? "Martes y jueves en oficina; lunes, miércoles y viernes remotos."
        : job.mode === "Remoto"
          ? "Sin días presenciales."
          : "Lunes a viernes en la sede indicada.",
    functions: [
      job.description,
      "Documentar los avances y compartir resultados con el equipo.",
      "Participar en reuniones de seguimiento con una persona supervisora.",
    ],
    benefits:
      "Acompañamiento y aprendizaje en equipo. Subvención por confirmar en una convocatoria real.",
  })),
  {
    id: 5,
    title: "Practicante de bienestar y psicología",
    company: "Centro Bienestar · Ejemplo",
    logo: "4fd6d.png",
    mode: "Presencial",
    location: "Lima",
    age: "Hoy",
    cycle: 7,
    area: "Psicología",
    careers: ["Psicología"],
    skills: ["Escucha activa", "Comunicación", "Trabajo en equipo"],
    description:
      "Apoya actividades de bienestar y organiza materiales psicoeducativos bajo supervisión profesional.",
    schedule: "Lunes a viernes · 9:00 a 15:00 · 30 h semanales",
    onsiteDays: "Lunes a viernes en la sede de Lima.",
    functions: [
      "Preparar materiales psicoeducativos.",
      "Apoyar talleres de bienestar bajo supervisión.",
      "Registrar la participación sin exponer datos personales.",
    ],
    benefits:
      "Supervisión profesional y formación. Condiciones económicas por confirmar.",
  },
  {
    id: 6,
    title: "Practicante de investigación en biología",
    company: "Laboratorio Universitario · Ejemplo",
    logo: "bac51.png",
    mode: "Híbrido",
    location: "Lima",
    age: "Hoy",
    cycle: 6,
    area: "Investigación",
    careers: ["Biología", "Biotecnología", "Farmacia y Bioquímica"],
    skills: ["Análisis de datos", "Bioseguridad", "Trabajo en equipo"],
    description:
      "Colabora en la organización de datos y revisión bibliográfica de proyectos de investigación.",
    schedule: "Lunes a viernes · 8:00 a 14:00 · 30 h semanales",
    onsiteDays:
      "Lunes, miércoles y viernes en laboratorio; martes y jueves remotos.",
    functions: [
      "Organizar registros de investigación.",
      "Revisar literatura científica con la guía del equipo.",
      "Aplicar protocolos de bioseguridad bajo supervisión.",
    ],
    benefits:
      "Tutoría académica y experiencia en investigación. Subvención por confirmar.",
  },
  {
    id: 7,
    title: "Practicante de nutrición comunitaria",
    company: "Programa Comunidad · Ejemplo",
    logo: "a5e7c.png",
    mode: "Presencial",
    location: "Lima",
    age: "Hace un día",
    cycle: 7,
    area: "Salud",
    careers: ["Nutrición", "Enfermería", "Salud Pública"],
    skills: ["Educación en salud", "Comunicación", "Excel"],
    description:
      "Apoya campañas de educación en salud con orientación de un equipo profesional.",
    schedule: "Lunes a viernes · 8:00 a 14:00 · 30 h semanales",
    onsiteDays: "Lunes a viernes en actividades comunitarias programadas.",
    functions: [
      "Preparar materiales educativos revisados por profesionales.",
      "Organizar la logística de talleres.",
      "Consolidar reportes de participación sin datos sensibles.",
    ],
    benefits:
      "Acompañamiento profesional. Movilidad y subvención por confirmar.",
  },
  {
    id: 8,
    title: "Practicante de gestión y comunicación",
    company: "Equipo de Proyectos · Ejemplo",
    logo: "4fd6d.png",
    mode: "Remoto",
    location: "Perú",
    age: "Hace 2 días",
    cycle: 6,
    area: "Gestión",
    careers: ["Administración", "Comunicación", "Educación"],
    skills: ["Excel", "Organización", "Comunicación"],
    description:
      "Apoya la coordinación de proyectos educativos y su comunicación.",
    schedule: "Lunes a viernes · 9:00 a 15:00 · 30 h semanales",
    onsiteDays: "Sin días presenciales.",
    functions: [
      "Actualizar cronogramas de proyectos.",
      "Preparar comunicaciones internas.",
      "Organizar indicadores y reportes.",
    ],
    benefits: "Mentoría y trabajo colaborativo. Subvención por confirmar.",
  },
];
export const initialPosts = [
  {
    id: "p1",
    author: "Pedro de la Cruz",
    initials: "PC",
    category: "Herramientas",
    time: "Hace 2 h",
    title: "Una herramienta para practicar antes de postular",
    body: "¡Hola, chicos! Les comparto HackerRank, una plataforma donde pueden practicar y mejorar habilidades técnicas como Python, Java y SQL. Además, pueden poner a prueba sus conocimientos y obtener certificaciones para agregar a su CV o LinkedIn.",
    image: "b0bcd.png",
    likes: 24,
    liked: false,
    comments: [
      {
        author: "María Fernández",
        body: "¡Gracias! Voy a practicar SQL esta semana.",
      },
    ],
  },
  {
    id: "p2",
    author: "María Fernández",
    initials: "MF",
    category: "CV",
    time: "Hace 5 h",
    title: "¿Cómo destacar mis proyectos?",
    body: "Estoy buscando mis primeras prácticas. ¿Cómo puedo destacar mis proyectos?",
    image: "",
    likes: 18,
    liked: false,
    comments: [
      {
        author: "Pedro de la Cruz",
        body: "Cuenta qué problema resolviste, cómo lo hiciste y qué resultado obtuviste.",
      },
    ],
  },
  {
    id: "p3",
    author: "Lucía Torres",
    initials: "LT",
    category: "Entrevistas",
    time: "Ayer",
    title: "Mi primera entrevista de prácticas",
    body: "Preparar ejemplos con la estructura situación, tarea, acción y resultado me ayudó a responder con más claridad. ¿Qué consejo les funcionó a ustedes?",
    image: "",
    likes: 12,
    liked: false,
    comments: [],
  },
];
export const initialEvents = [
  {
    id: "e1",
    title: "Entrevista de prácticas",
    date: "2026-11-06",
    time: "10:00",
    end: "10:30",
    type: "Entrevista",
    location: "Virtual",
    notes:
      "Repasar el perfil del puesto y preparar dos preguntas para el equipo.",
  },
  {
    id: "e2",
    title: "Taller de CV profesional",
    date: "2026-11-10",
    time: "16:00",
    end: "17:30",
    type: "Taller",
    location: "Virtual",
    notes: "Llevar una primera versión de tu CV.",
  },
  {
    id: "e3",
    title: "Feria Talento Joven",
    date: "2026-11-18",
    time: "09:00",
    end: "13:00",
    type: "Feria laboral",
    location: "Presencial",
    notes: "Preparar una presentación personal breve.",
  },
  {
    id: "e4",
    title: "Cierre de postulación Nova",
    date: "2026-11-25",
    time: "23:59",
    end: "23:59",
    type: "Vencimiento",
    location: "En línea",
    notes: "Revisar los documentos antes de enviar.",
  },
];
export const initialExperiences = [
  {
    id: "x1",
    title: "Proyecto de aplicación universitaria",
    organization: "Universidad Peruana Cayetano Heredia",
    type: "Proyecto académico",
    start: "2026-03",
    end: "2026-07",
    description:
      "Desarrollo de una aplicación web en equipo. Diseñé interfaces y participé en la implementación de funcionalidades y pruebas.",
  },
];
export const questions = [
  "Cuéntame sobre ti y por qué te interesa esta práctica.",
  "Describe un proyecto en el que resolviste un problema. ¿Cuál fue tu aporte?",
  "¿Cómo organizas tus tareas cuando tienes varias fechas de entrega?",
  "Cuéntame una situación en la que trabajaste en equipo.",
  "¿Qué te gustaría aprender durante tus prácticas?",
];
