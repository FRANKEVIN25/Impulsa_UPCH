import test from "node:test";
import assert from "node:assert/strict";
import {
  calendarDays,
  filterJobs,
  matchingSkills,
  answerTips,
  jobCompatibility,
  reviewAnswer,
} from "../src/utils/domain.mjs";
import { buildInterview, questionBank } from "../src/data/interviews.mjs";
test("calendar aligns Monday and crosses year boundaries", () => {
  const days = calendarDays(2026, 10);
  assert.equal(days[0].date, "2026-10-26");
  assert.equal(days[6].date, "2026-11-01");
  assert.equal(days.filter((d) => d.current).length, 30);
  assert.equal(calendarDays(2027, 0)[0].date, "2026-12-28");
});
test("calendar respects leap years", () => {
  assert.equal(calendarDays(2028, 1).filter((d) => d.current).length, 29);
  assert.equal(calendarDays(2027, 1).filter((d) => d.current).length, 28);
});
test("job search combines case insensitive text and modality", () => {
  const jobs = [
    {
      title: "Desarrollo",
      company: "Alicorp",
      location: "Lima",
      mode: "Híbrido",
    },
    {
      title: "Ciberseguridad",
      company: "NTT",
      location: "Lima",
      mode: "Remoto",
    },
  ];
  assert.equal(filterJobs(jobs, "  ALICORP  ", "Para ti").length, 1);
  assert.equal(filterJobs(jobs, "Lima", "Remoto")[0].company, "NTT");
  assert.equal(filterJobs(jobs, "inexistente", "Para ti").length, 0);
});
test("skill matching ignores case and whitespace", () => {
  assert.deepEqual(
    matchingSkills(["SQL", "Python", "Git"], [" sql ", "PYTHON"]),
    ["SQL", "Python"],
  );
});
test("interview guidance does not mistake whitespace for answers", () => {
  assert.equal(answerTips("  \n ").count, 0);
  assert.equal(answerTips(Array(25).fill("palabra").join(" ")).complete, true);
  assert.equal(answerTips("Una respuesta breve").complete, false);
});
test("compatibility lists missing skills instead of implying complete eligibility", () => {
  assert.deepEqual(
    jobCompatibility(
      { skills: ["SQL", "Python", "Git"] },
      { skills: [" sql ", "PYTHON"] },
    ),
    { matched: ["SQL", "Python"], missing: ["Git"], percent: 67 },
  );
  assert.equal(jobCompatibility({ skills: [] }, { skills: [] }).percent, 0);
});
test("interviews vary by area, skill, session and optional choice format", () => {
  assert.ok(questionBank.length >= 30);
  const tech = buildInterview("Tecnología", ["Python"], 0, 5);
  const health = buildInterview("Salud", ["Comunicación"], 0, 8, true);
  assert.equal(tech.length, 5);
  assert.equal(health.length, 8);
  assert.ok(tech.some((question) => question.area === "Tecnología"));
  assert.ok(health.some((question) => question.area === "Salud"));
  assert.equal(health.at(-1).kind, "choice");
  assert.notDeepEqual(tech, buildInterview("Tecnología", ["Python"], 1, 5));
});
test("feedback checks structure, not just word count", () => {
  const structured = reviewAnswer(
    "En un proyecto académico, desarrollé una consulta SQL y aprendí a validar los resultados.",
    ["SQL"],
  );
  assert.equal(structured.signals.filter((item) => item.found).length, 3);
  assert.deepEqual(structured.relevant, ["SQL"]);
  const repetitive = reviewAnswer(Array(30).fill("palabra").join(" "), [
    "Python",
  ]);
  assert.equal(repetitive.strengths.length, 0);
  assert.ok(repetitive.improvements.some((item) => item.includes("Python")));
});
