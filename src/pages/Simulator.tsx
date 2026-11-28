import { useEffect, useRef, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  MessageSquareText,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { PageTitle, Field } from "../components/UI";
import { GhostHelp } from "../components/Ghost";
import PracticeMedia from "../components/PracticeMedia";
import { jobs } from "../data/demo";
import { buildInterview, questionBank } from "../data/interviews.mjs";
import { reviewAnswer } from "../utils/domain.mjs";
import { useLocalState, useStorageError } from "../hooks/useLocalState";
type Question = {
  id: string;
  text: string;
  area: string;
  kind: string;
  options?: string[];
  correct?: string;
  explanation?: string;
};
type Practice = {
  phase: "prep" | "practice" | "results";
  jobId: string;
  index: number;
  questions: Question[];
  answers: string[];
  id: string;
};
const empty: Practice = {
  phase: "prep",
  jobId: "1",
  index: 0,
  questions: [],
  answers: [],
  id: "",
};
export default function Simulator() {
  const storageError = useStorageError();
  const [params] = useSearchParams();
  const [jobId, setJobId] = useState(params.get("oferta") || "1");
  const [count, setCount] = useState(5);
  const [mixed, setMixed] = useState(false);
  const [draft, setDraft] = useLocalState<Practice>("interview-draft", empty);
  const [history, setHistory] = useLocalState<
    { id?: string; date: string; responses: number; jobId?: string }[]
  >("interviews", []);
  const active =
    draft.phase !== "prep" &&
    Array.isArray(draft.questions) &&
    draft.questions.length > 0 &&
    Array.isArray(draft.answers);
  const phase = active ? draft.phase : "prep";
  const job =
    jobs.find((job) => job.id === Number(active ? draft.jobId : jobId)) ||
    jobs[0];
  const index = Math.max(0, Math.min(draft.index, draft.questions.length - 1));
  const question = draft.questions[index];
  const current = reviewAnswer(draft.answers[index] || "", job.skills);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (phase !== "prep") {
      heading.current?.focus();
      window.scrollTo(0, 0);
    }
  }, [index, phase]);
  function start() {
    const questions = buildInterview(
      job.area,
      job.skills,
      history.length +
        Number(sessionStorage.getItem("impulsa-practice-seed") || 0),
      count,
      mixed,
    ) as Question[];
    sessionStorage.setItem(
      "impulsa-practice-seed",
      String(Number(sessionStorage.getItem("impulsa-practice-seed") || 0) + 1),
    );
    setDraft({
      phase: "practice",
      jobId: String(job.id),
      index: 0,
      questions,
      answers: questions.map(() => ""),
      id: crypto.randomUUID(),
    });
  }
  function answer(text: string) {
    setDraft((value) => ({
      ...value,
      answers: value.answers.map((answer, i) =>
        i === value.index ? text.slice(0, 4000) : answer,
      ),
    }));
  }
  function next() {
    if (!draft.answers[index]?.trim()) return;
    if (index < draft.questions.length - 1)
      setDraft((value) => ({ ...value, index: index + 1 }));
    else {
      setHistory((value) =>
        value.some((item) => item.id === draft.id)
          ? value
          : [
              {
                id: draft.id,
                date: new Date().toISOString(),
                responses: draft.answers.filter(Boolean).length,
                jobId: draft.jobId,
              },
              ...value,
            ],
      );
      setDraft((value) => ({ ...value, phase: "results" }));
    }
  }
  return (
    <>
      <PageTitle
        title="Simulador de entrevistas"
        subtitle="Practica con preguntas del área y del puesto que te interesa."
      />
      <div className="info">
        Guía local de práctica. El resumen identifica señales de estructura y
        relación con el puesto; no califica tu capacidad ni predice una
        contratación.
      </div>
      {phase === "prep" ? (
        <div className="simulator-prep">
          <section className="card">
            <div className="feature-icon">
              <MessageSquareText size={30} />
            </div>
            <h2>Una práctica para tu siguiente paso.</h2>
            <p className="muted">
              Banco de {questionBank.length} preguntas, con variantes por área,
              habilidad y sesión.
            </p>
            <Field label="Selecciona una oferta para practicar">
              <select
                value={jobId}
                onChange={(event) => setJobId(event.target.value)}
              >
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title} · {job.company}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Duración de la práctica">
              <select
                value={count}
                onChange={(event) => setCount(Number(event.target.value))}
              >
                <option value={5}>5 preguntas · práctica breve</option>
                <option value={8}>8 preguntas · práctica ampliada</option>
              </select>
            </Field>
            <label className="checkbox-line">
              <input
                type="checkbox"
                checked={mixed}
                onChange={(event) => setMixed(event.target.checked)}
              />
              Incluir una pregunta de selección con explicación
            </label>
            <button className="btn dark full" onClick={start}>
              Comenzar simulación <ArrowRight size={17} />
            </button>
          </section>
          <section className="card tips-card">
            <span className="eyebrow">ANTES DE COMENZAR</span>
            <h2>Cuenta tu historia con claridad.</h2>
            <ol>
              <li>Lee los requisitos de {job.title}.</li>
              <li>
                Prepara ejemplos que demuestren{" "}
                {job.skills.slice(0, 2).join(" y ")}.
              </li>
              <li>Explica la situación, tu acción y el resultado.</li>
              <li>
                Escribe, dicta o ensaya frente a la cámara si lo prefieres.
              </li>
            </ol>
            <p className="field-hint">
              Las respuestas y el paso activo se conservan si sales o recargas.
            </p>
            <small className="muted">
              {history.length} prácticas completadas en este navegador.
            </small>
            <GhostHelp
              prompt="¿Cómo me preparo para esta entrevista?"
              context={`${job.title}. Requisitos: ${job.skills.join(", ")}`}
            />
          </section>
        </div>
      ) : phase === "practice" ? (
        <section className="card interview-card">
          <div className="section-caption">
            <span className="pill lavender">
              {job.area} · {job.company}
            </span>
            <small>
              Pregunta {index + 1} de {draft.questions.length}
            </small>
          </div>
          <progress value={index + 1} max={draft.questions.length} />
          <span className="eyebrow">
            {storageError
              ? "BORRADOR CONSERVADO EN ESTA SESIÓN"
              : "BORRADOR GUARDADO EN ESTE NAVEGADOR"}
          </span>
          <h2 ref={heading} tabIndex={-1}>
            {question.text}
          </h2>
          {question.kind === "choice" ? (
            <fieldset className="answer-options">
              <legend>Elige una respuesta</legend>
              {question.options?.map((option) => (
                <label className="experience-check" key={option}>
                  <input
                    type="radio"
                    name="choice"
                    value={option}
                    checked={draft.answers[index] === option}
                    onChange={() => answer(option)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </fieldset>
          ) : (
            <>
              <Field label="Tu respuesta">
                <textarea
                  value={draft.answers[index] || ""}
                  onChange={(event) => answer(event.target.value)}
                  placeholder="Describe una situación concreta, tu acción y lo que aprendiste…"
                  rows={7}
                  maxLength={4000}
                  lang="es"
                  spellCheck
                />
              </Field>
              <p className="muted">
                {current.count} palabras · {current.tip}
              </p>
              <PracticeMedia
                key={question.id}
                onTranscript={(text) =>
                  setDraft((value) => ({
                    ...value,
                    answers: value.answers.map((answer, i) =>
                      i === value.index
                        ? `${answer} ${text}`.trim().slice(0, 4000)
                        : answer,
                    ),
                  }))
                }
              />
              <GhostHelp
                prompt="Ayúdame a revisar mi respuesta para la entrevista"
                context={draft.answers[index]}
              />
            </>
          )}
          <div className="modal-actions">
            <button
              className="btn secondary"
              disabled={index === 0}
              onClick={() =>
                setDraft((value) => ({ ...value, index: index - 1 }))
              }
            >
              Anterior
            </button>
            <button
              className="btn"
              disabled={!draft.answers[index]?.trim()}
              onClick={next}
            >
              {index === draft.questions.length - 1
                ? "Ver resumen"
                : "Siguiente pregunta"}
              <ArrowRight size={16} />
            </button>
          </div>
          <Link className="text-button" to="/app">
            Guardar y salir de la práctica
          </Link>
        </section>
      ) : (
        <section className="card results-card">
          <div className="feature-icon">
            <CheckCircle2 size={32} />
          </div>
          <span className="eyebrow">UN PASO MÁS CERCA</span>
          <h2 ref={heading} tabIndex={-1}>
            ¡Completaste tu práctica!
          </h2>
          <p>
            Respondiste {draft.questions.length} preguntas para {job.title}.
          </p>
          <div className="feedback-grid">
            <div>
              <h3>Fortalezas observadas</h3>
              <p>
                {
                  draft.questions.filter(
                    (q, i) =>
                      q.kind === "text" &&
                      reviewAnswer(draft.answers[i], job.skills).signals.every(
                        (signal) => signal.found,
                      ),
                  ).length
                }{" "}
                respuestas con señales de contexto, acción y resultado.
              </p>
              <p>Revisa abajo qué partes se reconocieron en cada ejemplo.</p>
            </div>
            <div>
              <h3>Tu siguiente mejora</h3>
              <p>
                Escoge una respuesta, añade un resultado verificable y
                relaciónala con {job.skills.slice(0, 2).join(" o ")} cuando
                corresponda.
              </p>
            </div>
          </div>
          <p className="field-hint">
            Revisión automática por palabras y estructura. Puede pasar por alto
            ejemplos válidos; comprueba las sugerencias con tu propio criterio.
          </p>
          {draft.questions.map((q, i) => {
            const review = reviewAnswer(draft.answers[i], job.skills);
            return (
              <details key={q.id}>
                <summary>
                  {i + 1}. {q.text}
                </summary>
                <p className="preserve">{draft.answers[i]}</p>
                {q.kind === "choice" ? (
                  <div className="info">
                    {draft.answers[i] === q.correct
                      ? "La elección coincide con la orientación sugerida. "
                      : "Revisa la elección sugerida: "}
                    {q.correct}
                    <p>{q.explanation}</p>
                  </div>
                ) : (
                  <>
                    <h4>Fortalezas</h4>
                    <ul>
                      {(review.strengths.length
                        ? review.strengths
                        : [
                            "Aún falta desarrollar el ejemplo para reconocer su estructura.",
                          ]
                      ).map((text) => (
                        <li key={text}>{text}</li>
                      ))}
                    </ul>
                    <h4>Aspectos por mejorar</h4>
                    <ul>
                      {(review.improvements.length
                        ? review.improvements
                        : [review.tip]
                      ).map((text) => (
                        <li key={text}>{text}</li>
                      ))}
                    </ul>
                    <GhostHelp
                      prompt="Ayúdame a revisar esta respuesta"
                      context={draft.answers[i]}
                    />
                  </>
                )}
              </details>
            );
          })}
          <div className="modal-actions">
            <button
              className="btn"
              onClick={() => {
                setJobId(draft.jobId);
                setDraft(empty);
              }}
            >
              <RotateCcw size={16} />
              Volver a practicar
            </button>
            <button
              className="btn secondary"
              onClick={() =>
                setDraft((value) => ({ ...value, phase: "practice", index: 0 }))
              }
            >
              Mejorar mis respuestas
            </button>
            <Link
              className="btn secondary"
              to={`/app/ofertas?oferta=${job.id}`}
            >
              Volver a la oferta
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
