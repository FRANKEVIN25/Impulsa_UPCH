import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Bookmark, Check, Search, ArrowUpRight } from "lucide-react";
import { PageTitle, Modal, Empty, asset, Field } from "../components/UI";
import { jobs } from "../data/demo";
import { useApp } from "../context/AppContext";
import {
  filterJobs,
  matchingSkills,
  jobCompatibility,
  normalize,
} from "../utils/domain.mjs";
import { GhostHelp } from "../components/Ghost";
import { useLocalState } from "../hooks/useLocalState";
export default function Offers() {
  const { saved, setSaved, applications, setApplications, profile, notify } =
    useApp();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState("Para ti"),
    [apply, setApply] = useState(false);
  const [career, setCareer] = useState("");
  const [area, setArea] = useState("");
  const [skill, setSkill] = useState("");
  const [minimum, setMinimum] = useState(0);
  const [consult, setConsult] = useState(false);
  const [questions, setQuestions] = useLocalState<Record<string, string>>(
    "offer-questions",
    {},
  );
  const selected = jobs.find((j) => j.id === Number(params.get("oferta")));
  const visible = (filterJobs(jobs, query, filter) as typeof jobs)
    .filter((j) => filter !== "Guardadas" || saved.includes(j.id))
    .filter(
      (j) => filter !== "Mis postulaciones" || applications.includes(j.id),
    )
    .filter(
      (job) =>
        !career ||
        job.careers.some((value) => normalize(value) === normalize(career)),
    )
    .filter((job) => !area || job.area === area)
    .filter(
      (job) =>
        !skill ||
        job.skills.some((value) => normalize(value) === normalize(skill)),
    )
    .filter((job) => jobCompatibility(job, profile).percent >= minimum)
    .sort((a, b) =>
      filter === "Para ti"
        ? jobCompatibility(b, profile).percent -
          jobCompatibility(a, profile).percent
        : a.id - b.id,
    );
  function toggleSave(id: number) {
    setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }
  return (
    <>
      <PageTitle
        title="Ofertas de prácticas"
        subtitle="Encuentra una oportunidad que crezca contigo."
      />
      <div className="search-box">
        <Search size={19} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar prácticas, empresas..."
          aria-label="Buscar prácticas"
        />
        {query && (
          <button onClick={() => setQuery("")} className="text-button">
            Limpiar
          </button>
        )}
      </div>
      <details className="offer-filter-panel" open>
        <summary>Filtrar por tu perfil</summary>
        <div className="offer-filters">
          <Field label="Carrera">
            <select
              value={career}
              onChange={(event) => setCareer(event.target.value)}
            >
              <option value="">Todas las carreras</option>
              {[...new Set(jobs.flatMap((job) => job.careers))]
                .sort()
                .map((value) => (
                  <option key={value}>{value}</option>
                ))}
            </select>
          </Field>
          <Field label="Área">
            <select
              value={area}
              onChange={(event) => setArea(event.target.value)}
            >
              <option value="">Todas las áreas</option>
              {[...new Set(jobs.map((job) => job.area))].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </Field>
          <Field label="Habilidad requerida">
            <select
              value={skill}
              onChange={(event) => setSkill(event.target.value)}
            >
              <option value="">Cualquier habilidad</option>
              {[...new Set(jobs.flatMap((job) => job.skills))]
                .sort()
                .map((value) => (
                  <option key={value}>{value}</option>
                ))}
            </select>
          </Field>
          <Field label="Coincidencia de habilidades">
            <select
              value={minimum}
              onChange={(event) => setMinimum(Number(event.target.value))}
            >
              <option value={0}>Mostrar todas</option>
              <option value={1}>Al menos una coincidencia</option>
              <option value={50}>50 % o más</option>
              <option value={100}>Todas las habilidades</option>
            </select>
          </Field>
        </div>
        <p className="field-hint">
          Se comparan habilidades declaradas. La coincidencia no garantiza que
          cumplas todos los requisitos ni predice una contratación.
        </p>
        <button
          className="text-button"
          onClick={() => {
            setCareer("");
            setArea("");
            setSkill("");
            setMinimum(0);
            setQuery("");
            setFilter("Para ti");
          }}
        >
          Restablecer filtros
        </button>
      </details>
      <GhostHelp
        prompt="Ayúdame a encontrar ofertas relacionadas con mi perfil"
        label="Orientarme con Ghost"
      />
      <div className="chips">
        {[
          "Para ti",
          "Prácticas",
          "Remoto",
          "Guardadas",
          "Mis postulaciones",
        ].map((t) => (
          <button
            key={t}
            aria-pressed={filter === t}
            className={filter === t ? "selected" : ""}
            onClick={() => setFilter(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="section-heading">
        <h2>{filter === "Para ti" ? "Recomendadas para ti" : filter}</h2>
        <small className="muted">
          {visible.length} oportunidades de ejemplo
        </small>
      </div>
      <div className="offers-grid">
        {visible.map((j) => (
          <article className="job-card card" key={j.id}>
            <div className="job-heading">
              <img
                className="company-logo"
                src={asset(j.logo)}
                alt={j.company}
              />
              <div className="grow">
                <h3>{j.title}</h3>
                <small>{j.company}</small>
              </div>
              <button
                className="btn dark small"
                onClick={() => {
                  setParams({ oferta: String(j.id) });
                  setApply(false);
                }}
              >
                {applications.includes(j.id) ? "Ver postulación" : "Postular"}
              </button>
            </div>
            <div className="job-meta">
              <span>
                <img src={asset("42a9d.png")} alt="" />
                {j.mode}
              </span>
              <span>
                <img src={asset("a4cc6.png")} alt="" />
                {j.location}
              </span>
              <span>
                <img src={asset("30723.png")} alt="" />
                {j.age}
              </span>
            </div>
            <p>Dirigido a estudiantes de {j.cycle}.° ciclo en adelante</p>
            <div className="match-caption">
              <span className="pill lavender">{j.area}</span>
              <span>
                {jobCompatibility(j, profile).percent} % de habilidades
                coincidentes
              </span>
            </div>
            <small className="muted">{j.schedule}</small>
            <div className="job-actions">
              <button
                className={
                  "save-button " + (saved.includes(j.id) ? "saved" : "")
                }
                onClick={() => toggleSave(j.id)}
              >
                <img src={asset("14a29.png")} alt="" />
                {saved.includes(j.id)
                  ? "Guardada para simulación"
                  : "Añadir a simulación"}
              </button>
              <button
                className="text-button"
                onClick={() => {
                  setParams({ oferta: String(j.id) });
                  setApply(false);
                }}
              >
                Ver detalles <ArrowUpRight size={13} />
              </button>
            </div>
          </article>
        ))}
      </div>
      {visible.length === 0 && (
        <Empty
          title="No encontramos ofertas"
          detail="Prueba otra búsqueda o cambia el filtro."
          action={
            <button
              className="btn"
              onClick={() => {
                setQuery("");
                setFilter("Para ti");
                setCareer("");
                setArea("");
                setSkill("");
                setMinimum(0);
              }}
            >
              Ver todas
            </button>
          }
        />
      )}
      <p className="footnote">
        Convocatorias ficticias para demostrar la interfaz. No se envían
        postulaciones a empresas.
      </p>
      {selected && (
        <Modal
          title={apply ? "Prepara tu postulación" : selected.title}
          onClose={() => {
            setParams({});
            setApply(false);
          }}
        >
          <p className="field-hint">
            Oferta de ejemplo. Estas condiciones muestran cómo se presentará una
            convocatoria real.
          </p>
          <div className="company-line">
            <img src={asset(selected.logo)} alt={selected.company} />
            <div>
              <strong>{selected.company}</strong>
              <p>
                {selected.mode} · {selected.location}
              </p>
            </div>
          </div>
          <p>{selected.description}</p>
          <dl className="offer-facts">
            <div>
              <dt>Carreras</dt>
              <dd>{selected.careers.join(", ")}</dd>
            </div>
            <div>
              <dt>Horario y dedicación</dt>
              <dd>{selected.schedule}</dd>
            </div>
            <div>
              <dt>Días presenciales</dt>
              <dd>{selected.onsiteDays}</dd>
            </div>
            <div>
              <dt>Acompañamiento y condiciones</dt>
              <dd>{selected.benefits}</dd>
            </div>
          </dl>
          <h3>Funciones</h3>
          <ul>
            {selected.functions.map((value) => (
              <li key={value}>{value}</li>
            ))}
          </ul>
          <h3>Requisitos</h3>
          <p>
            Desde {selected.cycle}.° ciclo. Interés por aprender y
            disponibilidad para prácticas.
          </p>
          <div className="skill-list">
            {selected.skills.map((s) => (
              <span
                className={
                  "skill " +
                  (matchingSkills([s], profile.skills).length ? "matched" : "")
                }
                key={s}
              >
                {s}
              </span>
            ))}
          </div>
          <div className="compatibility-detail">
            <h3>Tu perfil frente a esta oferta</h3>
            <p>
              <strong>Habilidades que declaras:</strong>{" "}
              {jobCompatibility(selected, profile).matched.join(", ") ||
                "Todavía no hay coincidencias."}
            </p>
            <p>
              <strong>Por desarrollar o agregar con evidencia:</strong>{" "}
              {jobCompatibility(selected, profile).missing.join(", ") ||
                "Coinciden todas las habilidades listadas."}
            </p>
            <p>
              <strong>Carrera:</strong>{" "}
              {selected.careers.some(
                (value) => normalize(value) === normalize(profile.career),
              )
                ? "Tu carrera aparece entre las solicitadas."
                : "Tu carrera no figura en la lista. Confirma si aceptan perfiles afines antes de postular."}
            </p>
            <Link className="text-button" to="/app/perfil">
              Revisar mis competencias
            </Link>
          </div>
          <GhostHelp
            prompt="Ayúdame a comparar los requisitos de esta oferta"
            context={`${selected.title}. Habilidades: ${selected.skills.join(", ")}. Horario: ${selected.schedule}. Días presenciales: ${selected.onsiteDays}`}
          />
          <button
            type="button"
            className="text-button"
            onClick={() => setConsult((value) => !value)}
          >
            Consultar dudas de la oferta
          </button>
          {consult && (
            <div className="consultation-draft">
              <h3>Prepara tus preguntas</h3>
              <p className="field-hint">
                Esta convocatoria es un ejemplo y no tiene un empleador
                conectado. Guarda un borrador para consultar horarios,
                supervisión o condiciones cuando tengas un contacto real.
              </p>
              <Field label="Preguntas para el empleador">
                <textarea
                  value={questions[selected.id] || ""}
                  maxLength={1500}
                  placeholder="¿La universidad puede validar estas prácticas? ¿Cómo se coordina el horario de clases?"
                  onChange={(event) =>
                    setQuestions((value) => ({
                      ...value,
                      [selected.id]: event.target.value,
                    }))
                  }
                />
              </Field>
              <button
                className="btn secondary small"
                disabled={!questions[selected.id]?.trim()}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(questions[selected.id]);
                    notify("Preguntas copiadas. No se envió ningún mensaje.");
                  } catch {
                    notify(
                      "Selecciona y copia tus preguntas desde el campo de texto.",
                    );
                  }
                }}
              >
                Copiar preguntas
              </button>
              <small className="muted">
                Borrador guardado en este navegador.
              </small>
            </div>
          )}
          <div className="info">
            Tu perfil coincide con{" "}
            {matchingSkills(selected.skills, profile.skills).length} de{" "}
            {selected.skills.length} habilidades de esta oferta.
          </div>
          {applications.includes(selected.id) ? (
            <div className="success">
              <Check size={20} /> Postulación registrada en esta demostración.
            </div>
          ) : apply ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setApplications((a) => [...a, selected.id]);
                setApply(false);
                notify(
                  "Postulación demo registrada. No se ha enviado a la empresa.",
                );
              }}
            >
              <Field label="¿Por qué te interesa esta práctica?">
                <textarea
                  required
                  minLength={20}
                  maxLength={1500}
                  name="motivation"
                  placeholder="Cuéntanos qué te gustaría aportar y aprender..."
                />
              </Field>
              <label className="checkbox-line">
                <input type="checkbox" required /> Entiendo que esta es una
                postulación de demostración.
              </label>
              <button className="btn full">Confirmar postulación demo</button>
            </form>
          ) : (
            <button className="btn dark full" onClick={() => setApply(true)}>
              Continuar a postulación
            </button>
          )}
          <div className="modal-actions">
            <button
              className="btn secondary"
              onClick={() => toggleSave(selected.id)}
            >
              <Bookmark size={16} />
              {saved.includes(selected.id)
                ? "Quitar de guardadas"
                : "Guardar oferta"}
            </button>
            <Link
              className="btn secondary"
              to={"/app/simulador?oferta=" + selected.id}
            >
              Practicar entrevista
            </Link>
          </div>
        </Modal>
      )}
    </>
  );
}
