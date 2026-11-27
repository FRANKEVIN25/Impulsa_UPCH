export function calendarDays(year, month) {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(year, month, 1 - offset + i);
    return {
      day: d.getDate(),
      current: d.getMonth() === month,
      date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
    };
  });
}
export function matchingSkills(required, owned) {
  return required.filter((s) =>
    owned.some((o) => o.toLowerCase().trim() === s.toLowerCase().trim()),
  );
}
export function filterJobs(jobs, query, filter) {
  const q = normalize(query);
  return jobs.filter(
    (j) =>
      (filter !== "Remoto" || j.mode === "Remoto") &&
      normalize(
        `${j.title} ${j.company} ${j.location} ${j.area || ""} ${(j.careers || []).join(" ")} ${(j.skills || []).join(" ")}`,
      ).includes(q),
  );
}
export function answerTips(answer) {
  const count = answer.trim().split(/\s+/).filter(Boolean).length;
  return {
    count,
    complete: count >= 25,
    tip:
      count >= 25
        ? "Tu respuesta tiene una extensión útil para practicar. Revisa que incluya tu acción y un resultado concreto."
        : "Amplía tu respuesta con una situación, tu acción y un resultado concreto.",
  };
}
export function normalize(value = "") {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}
export function jobCompatibility(job, profile) {
  const matched = matchingSkills(job.skills, profile.skills);
  return {
    matched,
    missing: job.skills.filter((skill) => !matched.includes(skill)),
    percent: job.skills.length
      ? Math.round((matched.length / job.skills.length) * 100)
      : 0,
  };
}
export function profileProgress(profile) {
  const fields = [
    profile.name,
    profile.email,
    profile.career,
    profile.cycle,
    profile.phone,
    profile.location,
    profile.about,
    profile.skills.length >= 3,
    profile.availability,
    profile.modality,
  ];
  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
}
export function reviewAnswer(answer, skills = []) {
  const text = normalize(answer);
  const count = answer.trim().split(/\s+/).filter(Boolean).length;
  const signals = [
    {
      label: "Contexto",
      found:
        /proyecto|curso|equipo|durante|situacion|practica|investigacion|paciente|campana/.test(
          text,
        ),
      tip: "Sitúa el ejemplo: ¿dónde ocurrió y cuál era el reto?",
    },
    {
      label: "Tu acción",
      found:
        /\b(organice|propuse|desarrolle|analice|disene|implemente|coordine|revise|apoye|realice|mi aporte|mi responsabilidad|mi tarea)\b/.test(
          text,
        ),
      tip: "Explica qué hiciste tú, con un verbo y una acción concreta.",
    },
    {
      label: "Resultado o aprendizaje",
      found: /resultado|logr|aprend|mejor|reduj|consegu|complet|entreg|%/.test(
        text,
      ),
      tip: "Añade el resultado observado o lo que aprendiste, sin inventar cifras.",
    },
  ];
  const relevant = skills.filter((skill) => text.includes(normalize(skill)));
  const strengths = signals
    .filter((signal) => signal.found)
    .map(
      (signal) => `Incluyes una referencia a ${signal.label.toLowerCase()}.`,
    );
  const improvements = signals
    .filter((signal) => !signal.found)
    .map((signal) => signal.tip);
  if (count < 25)
    improvements.unshift(
      "Desarrolla el ejemplo: tu respuesta es breve para reconocer el contexto y tu aporte.",
    );
  if (count > 180)
    improvements.push(
      "Resume los detalles secundarios para responder de forma más directa.",
    );
  if (skills.length && !relevant.length)
    improvements.push(
      `Relaciona tu ejemplo con un requisito del puesto, como ${skills.slice(0, 2).join(" o ")}, si forma parte de tu experiencia.`,
    );
  return {
    count,
    signals,
    relevant,
    strengths,
    improvements,
    tip:
      improvements[0] ||
      "El ejemplo incluye señales de contexto, acción y resultado. Revisa que refleje lo que realmente hiciste.",
  };
}
