import { useState } from "react";
import { Modal, Field } from "./UI";
import { GhostHelp } from "./Ghost";
import { useApp } from "../context/AppContext";
import type { initialExperiences } from "../data/demo";
export type ExperienceItem = (typeof initialExperiences)[number];
export function ExperienceEditor({
  item,
  onClose,
  onSave,
}: {
  item: ExperienceItem | null;
  onClose: () => void;
  onSave?: (id: string) => void;
}) {
  const { setExperiences, notify } = useApp();
  const [error, setError] = useState("");
  const [description, setDescription] = useState(item?.description || "");
  return (
    <Modal
      title={item ? "Editar experiencia" : "Agregar experiencia"}
      onClose={onClose}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          if (
            data.get("end") &&
            String(data.get("end")) < String(data.get("start"))
          ) {
            setError("La fecha de fin no puede ser anterior a la de inicio.");
            return;
          }
          const value = {
            id: item?.id || crypto.randomUUID(),
            title: String(data.get("title")).trim(),
            organization: String(data.get("organization")).trim(),
            type: String(data.get("type")),
            start: String(data.get("start")),
            end: String(data.get("end")),
            description: description.trim(),
          };
          if (!value.title || !value.organization || !value.description) {
            setError("Completa los campos con texto, no solo espacios.");
            return;
          }
          setExperiences((items) =>
            item
              ? items.map((existing) =>
                  existing.id === item.id ? value : existing,
                )
              : [value, ...items],
          );
          onSave?.(value.id);
          onClose();
          notify("Experiencia guardada. Ya puedes incluirla en tu CV.");
        }}
      >
        <Field label="Cargo o nombre del proyecto">
          <input
            name="title"
            defaultValue={item?.title}
            required
            maxLength={100}
            placeholder="Ej. Proyecto de análisis de datos de un curso"
          />
        </Field>
        <Field label="Organización">
          <input
            name="organization"
            defaultValue={item?.organization}
            required
            maxLength={120}
            aria-describedby="organization-hint"
            placeholder="Ej. UPCH, asociación o proyecto independiente"
          />
        </Field>
        <p className="field-hint" id="organization-hint">
          Empresa, universidad o colectivo donde participaste. Si fue personal,
          escribe «Proyecto independiente».
        </p>
        <Field label="Tipo de experiencia">
          <select name="type" defaultValue={item?.type}>
            {[
              "Proyecto académico",
              "Prácticas",
              "Voluntariado",
              "Trabajo",
              "Proyecto personal",
            ].map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </Field>
        <div className="form-grid">
          <Field label="Inicio">
            <input
              type="month"
              name="start"
              defaultValue={item?.start}
              required
            />
          </Field>
          <Field label="Fin (vacío si continúa)">
            <input type="month" name="end" defaultValue={item?.end} />
          </Field>
        </div>
        <Field label="Describe tu aporte y tus logros">
          <textarea
            name="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required
            maxLength={2000}
            rows={5}
            lang="es"
            spellCheck
            placeholder="En [proyecto], me encargué de [acción]. El resultado fue [resultado verificable]."
          />
        </Field>
        <details className="field-example">
          <summary>Ver un ejemplo de redacción</summary>
          <p>
            «Organicé las tareas de un proyecto académico y diseñé un registro
            compartido. El equipo entregó el prototipo en la fecha prevista y
            aprendí a documentar los acuerdos».
          </p>
          <p>Adáptalo a lo que realmente hiciste.</p>
        </details>
        <GhostHelp
          prompt="Ayúdame a revisar la redacción de esta experiencia para mi CV"
          context={description}
          label="Ver una guía de redacción"
        />
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn full">Guardar experiencia</button>
      </form>
    </Modal>
  );
}
