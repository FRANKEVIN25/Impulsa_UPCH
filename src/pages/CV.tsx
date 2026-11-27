import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FileUser,
  ArrowRight,
  ArrowLeft,
  Download,
  Check,
  CheckCircle2,
} from "lucide-react";
import { PageTitle, Field, Modal } from "../components/UI";
import { ExperienceEditor } from "../components/ExperienceEditor";
import type { ExperienceItem } from "../components/ExperienceEditor";
import { GhostHelp } from "../components/Ghost";
import { useApp } from "../context/AppContext";
import { useLocalState, useStorageError } from "../hooks/useLocalState";
import { downloadCV } from "../utils/download";
import type { CVData } from "../utils/download";
export default function CV() {
  const storageError = useStorageError();
  const { profile, experiences, setExperiences, notify } = useApp();
  const [savedStep, setStep] = useLocalState("cv-step", 0);
  const step = Number.isFinite(savedStep)
    ? Math.min(4, Math.max(0, savedStep))
    : 0;
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState<ExperienceItem | null | undefined>();
  const [remove, setRemove] = useState<ExperienceItem | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [cv, setCV] = useLocalState<CVData>("cv", {
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    location: profile.location,
    summary: profile.about,
    career: profile.career,
    university: "Universidad Peruana Cayetano Heredia",
    cycle: profile.cycle,
    skills: profile.skills.join(", "),
    languages: "Español: nativo\nInglés: básico",
    template: "classic",
    photo: "",
  });
  const [included, setIncluded] = useLocalState<string[]>(
    "cv-experiences",
    experiences.map((x) => x.id),
  );
  const selected = experiences.filter((x) => included.includes(x.id));
  const steps = [
    "Datos personales",
    "Formación académica",
    "Experiencia y habilidades",
    "Tu CV está listo",
  ];
  function update(key: keyof CVData, value: string) {
    setCV((c) => ({ ...c, [key]: value }));
  }
  async function download() {
    setBusy(true);
    try {
      await downloadCV(cv, selected);
      notify("Tu CV en PDF está listo.");
    } catch {
      notify("No se pudo generar el PDF. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageTitle
        title="Genera tu CV"
        subtitle="Dale forma a tu talento, paso a paso."
      />
      {step > 0 && (
        <div className="draft-status">
          <span>
            {storageError
              ? "Borrador conservado en esta sesión"
              : "✓ Borrador guardado en este navegador"}{" "}
            · Paso {Math.min(step, 3)} de 3
          </span>
          <GhostHelp prompt="Ayúdame a mejorar mi CV" context={cv.summary} />
        </div>
      )}
      {step === 0 ? (
        <div className="cv-intro card">
          <div className="feature-icon large">
            <FileUser size={40} />
          </div>
          <span className="eyebrow">TU HISTORIA, BIEN CONTADA</span>
          <h2>
            Un CV que muestre
            <br />
            lo que puedes aportar.
          </h2>
          <p>
            Completa tus datos, elige tus experiencias y descarga un currículum
            listo para compartir.
          </p>
          <div className="cv-features">
            <span>
              <Check size={17} /> Diseño claro y profesional
            </span>
            <span>
              <Check size={17} /> Descarga en PDF
            </span>
            <span>
              <Check size={17} /> Tus datos guardados localmente
            </span>
          </div>
          <button className="btn dark" onClick={() => setStep(1)}>
            Crear mi CV <ArrowRight size={17} />
          </button>
          <small className="muted">
            Puedes continuar en otro momento desde este navegador. Ghost ofrece
            una guía local para cada paso.
          </small>
        </div>
      ) : (
        <>
          <ol className="wizard-steps">
            {steps.map((s, i) => (
              <li
                className={
                  step === i + 1 ? "active" : step > i + 1 ? "done" : ""
                }
                key={s}
              >
                <span>{step > i + 1 ? <Check size={14} /> : i + 1}</span>
                <strong>{s}</strong>
              </li>
            ))}
          </ol>
          {step < 4 ? (
            <section className="card cv-form">
              <span className="eyebrow">PASO {step} DE 3</span>
              <h2>{steps[step - 1]}</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (step === 1 && !cv.summary.trim()) {
                    notify("Escribe tu perfil profesional antes de continuar.");
                    return;
                  }
                  setStep(step + 1);
                  window.scrollTo(0, 0);
                }}
              >
                {step === 1 ? (
                  <>
                    <div className="form-grid">
                      {[
                        ["name", "Nombre completo"],
                        ["email", "Correo electrónico"],
                        ["phone", "Teléfono"],
                        ["location", "Ciudad y país"],
                      ].map(([key, label]) => (
                        <Field label={label} key={key}>
                          <input
                            value={cv[key as keyof CVData]}
                            onChange={(e) =>
                              update(key as keyof CVData, e.target.value)
                            }
                            type={key === "email" ? "email" : "text"}
                            required
                            maxLength={120}
                            placeholder={
                              {
                                name: "Ej. Ana Pérez",
                                email: "Ej. ana.perez@upch.pe",
                                phone: "Ej. +51 999 123 456",
                                location: "Ej. Lima, Perú",
                              }[key]
                            }
                          />
                        </Field>
                      ))}
                    </div>
                    <Field label="Perfil profesional">
                      <textarea
                        value={cv.summary}
                        onChange={(e) => update("summary", e.target.value)}
                        placeholder="Quién eres, qué te interesa y qué puedes aportar"
                        required
                        maxLength={1500}
                        rows={5}
                      />
                    </Field>
                    <details className="field-example">
                      <summary>Ver ejemplo de perfil profesional</summary>
                      <p>
                        «Estudiante de {cv.career} con interés en [área]. En
                        [proyecto o curso] desarrollé [habilidad]. Busco una
                        práctica donde pueda aportar [contribución] y seguir
                        aprendiendo».
                      </p>
                      <p>Usa tus propios datos y experiencias.</p>
                    </details>
                    <Field label="Fotografía opcional">
                      <input
                        type="file"
                        accept="image/jpeg,image/png"
                        onChange={async (event) => {
                          const file = event.target.files?.[0];
                          if (!file) return;
                          setPhotoError("");
                          if (
                            !["image/jpeg", "image/png"].includes(file.type) ||
                            file.size > 2 * 1024 * 1024
                          ) {
                            setPhotoError(
                              "Elige una imagen JPG o PNG de hasta 2 MB.",
                            );
                            event.target.value = "";
                            return;
                          }
                          const url = URL.createObjectURL(file);
                          try {
                            const image = new Image();
                            image.src = url;
                            await image.decode();
                            const canvas = document.createElement("canvas");
                            canvas.width = 240;
                            canvas.height = 240;
                            const ctx = canvas.getContext("2d")!;
                            const side = Math.min(image.width, image.height);
                            ctx.drawImage(
                              image,
                              (image.width - side) / 2,
                              (image.height - side) / 2,
                              side,
                              side,
                              0,
                              0,
                              240,
                              240,
                            );
                            update(
                              "photo",
                              canvas.toDataURL("image/jpeg", 0.8),
                            );
                          } catch {
                            setPhotoError(
                              "No se pudo leer la imagen. Prueba con otra fotografía.",
                            );
                          } finally {
                            URL.revokeObjectURL(url);
                            event.target.value = "";
                          }
                        }}
                      />
                    </Field>
                    <p className="field-hint">
                      Tu CV funciona sin fotografía. La imagen solo se guarda en
                      este navegador y se incluye en el PDF si la agregas.
                    </p>
                    {cv.photo && (
                      <div className="photo-control">
                        <img src={cv.photo} alt="Fotografía del CV" />
                        <button
                          type="button"
                          className="text-button"
                          onClick={() => update("photo", "")}
                        >
                          Quitar fotografía
                        </button>
                      </div>
                    )}
                    {photoError && (
                      <p className="error" role="alert">
                        {photoError}
                      </p>
                    )}
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => {
                        setCV((c) => ({
                          ...c,
                          name: profile.name,
                          email: profile.email,
                          phone: profile.phone,
                          location: profile.location,
                          summary: profile.about,
                        }));
                        notify("Datos actualizados desde tu perfil.");
                      }}
                    >
                      Actualizar desde mi perfil
                    </button>
                  </>
                ) : step === 2 ? (
                  <>
                    {[
                      ["career", "Carrera profesional"],
                      ["university", "Universidad o institución"],
                      ["cycle", "Ciclo o estado de estudios"],
                    ].map(([key, label]) => (
                      <Field label={label} key={key}>
                        <input
                          value={cv[key as keyof CVData]}
                          onChange={(e) =>
                            update(key as keyof CVData, e.target.value)
                          }
                          required
                          maxLength={150}
                          placeholder={
                            {
                              career: "Ej. Psicología",
                              university:
                                "Ej. Universidad Peruana Cayetano Heredia",
                              cycle: "Ej. 8.° ciclo o egresado/a",
                            }[key]
                          }
                        />
                      </Field>
                    ))}
                  </>
                ) : (
                  <>
                    <h3>Selecciona las experiencias que deseas incluir</h3>
                    <button
                      type="button"
                      className="btn secondary"
                      onClick={() => setEdit(null)}
                    >
                      Agregar experiencia o proyecto
                    </button>
                    {experiences.map((x) => (
                      <div className="cv-experience-row" key={x.id}>
                        <label key={x.id} className="experience-check">
                          <input
                            type="checkbox"
                            checked={included.includes(x.id)}
                            onChange={() =>
                              setIncluded((ids) =>
                                ids.includes(x.id)
                                  ? ids.filter((id) => id !== x.id)
                                  : [...ids, x.id],
                              )
                            }
                          />
                          <span>
                            <strong>{x.title}</strong>
                            <small>{x.organization}</small>
                          </span>
                        </label>
                        <div className="inline-buttons">
                          <button
                            type="button"
                            className="text-button"
                            onClick={() => setEdit(x)}
                            aria-label={"Editar " + x.title}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="text-button danger-text"
                            onClick={() => setRemove(x)}
                            aria-label={"Eliminar " + x.title}
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    ))}
                    {!experiences.length && (
                      <p className="muted">
                        No tienes experiencias guardadas. Puedes crear un CV
                        académico sin experiencia.
                      </p>
                    )}
                    <Link
                      className="text-button"
                      to="/app/experiencia?volver=cv"
                    >
                      Administrar mis experiencias →
                    </Link>
                    <Field label="Habilidades">
                      <textarea
                        value={cv.skills}
                        onChange={(e) => update("skills", e.target.value)}
                        required
                        maxLength={1200}
                      />
                    </Field>
                    <p className="field-hint">
                      Ejemplo de idiomas: Español: nativo; Inglés: intermedio.
                      Indica el nivel que puedes demostrar.
                    </p>
                    <Field label="Plantilla del CV">
                      <select
                        value={cv.template || "classic"}
                        onChange={(event) =>
                          update("template", event.target.value)
                        }
                      >
                        <option value="classic">
                          Clásica · sobria y sin color
                        </option>
                        <option value="modern">
                          Contemporánea · acentos morados
                        </option>
                      </select>
                    </Field>
                    <Field label="Idiomas y nivel">
                      <textarea
                        value={cv.languages}
                        onChange={(e) => update("languages", e.target.value)}
                        maxLength={600}
                      />
                    </Field>
                  </>
                )}
                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => setStep(step - 1)}
                  >
                    <ArrowLeft size={16} /> Atrás
                  </button>
                  <button className="btn">
                    {step === 3 ? "Generar vista previa" : "Continuar"}{" "}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            </section>
          ) : (
            <>
              <div className="cv-ready">
                <CheckCircle2 size={25} />
                <div>
                  <h2>¡Tu CV está listo!</h2>
                  <p>Revísalo antes de descargarlo y compartirlo.</p>
                </div>
                <button className="btn dark" disabled={busy} onClick={download}>
                  <Download size={17} />
                  {busy ? "Generando..." : "Descargar PDF"}
                </button>
              </div>
              <article
                className={"cv-preview template-" + (cv.template || "classic")}
              >
                <header>
                  {cv.photo && (
                    <img
                      className="cv-photo"
                      src={cv.photo}
                      alt="Fotografía del CV"
                    />
                  )}
                  <h1>{cv.name}</h1>
                  <p>
                    {cv.email} · {cv.phone} · {cv.location}
                  </p>
                </header>
                <section>
                  <h2>PERFIL PROFESIONAL</h2>
                  <p className="preserve">{cv.summary}</p>
                </section>
                <section>
                  <h2>FORMACIÓN ACADÉMICA</h2>
                  <h3>{cv.career}</h3>
                  <p>
                    {cv.university} · {cv.cycle}
                  </p>
                </section>
                {!!selected.length && (
                  <section>
                    <h2>EXPERIENCIA Y PROYECTOS</h2>
                    {selected.map((e) => (
                      <div className="cv-experience" key={e.id}>
                        <h3>{e.title}</h3>
                        <small>
                          {e.organization} | {e.start} — {e.end || "Actualidad"}
                        </small>
                        <p className="preserve">{e.description}</p>
                      </div>
                    ))}
                  </section>
                )}
                <section>
                  <h2>HABILIDADES</h2>
                  <p className="preserve">{cv.skills}</p>
                </section>
                {cv.languages && (
                  <section>
                    <h2>IDIOMAS</h2>
                    <p className="preserve">{cv.languages}</p>
                  </section>
                )}
              </article>
              <div className="modal-actions">
                <button className="btn secondary" onClick={() => setStep(1)}>
                  Editar mi CV
                </button>
                <button className="btn" disabled={busy} onClick={download}>
                  <Download size={17} /> Descargar PDF
                </button>
              </div>
            </>
          )}
        </>
      )}
      {edit !== undefined && (
        <ExperienceEditor
          item={edit}
          onClose={() => setEdit(undefined)}
          onSave={(id) =>
            setIncluded((ids) => (ids.includes(id) ? ids : [...ids, id]))
          }
        />
      )}
      {remove && (
        <Modal
          title="Eliminar experiencia del CV"
          onClose={() => setRemove(null)}
        >
          <p>¿Eliminar «{remove.title}» de tus experiencias y del CV?</p>
          <div className="modal-actions">
            <button className="btn secondary" onClick={() => setRemove(null)}>
              Conservar experiencia
            </button>
            <button
              className="btn danger"
              onClick={() => {
                setExperiences((items) =>
                  items.filter((item) => item.id !== remove.id),
                );
                setIncluded((ids) => ids.filter((id) => id !== remove.id));
                setRemove(null);
                notify("Experiencia eliminada.");
              }}
            >
              Confirmar eliminación
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
