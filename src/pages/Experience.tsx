import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Plus, BriefcaseBusiness, Pencil, Trash2 } from "lucide-react";
import { PageTitle, Modal, Empty } from "../components/UI";
import { ExperienceEditor } from "../components/ExperienceEditor";
import type { ExperienceItem } from "../components/ExperienceEditor";
import { GhostHelp } from "../components/Ghost";
import { useApp } from "../context/AppContext";
export default function Experience() {
  const { experiences, setExperiences, notify } = useApp();
  const [params] = useSearchParams();
  const [edit, setEdit] = useState<ExperienceItem | null | undefined>();
  const [detail, setDetail] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);
  const selected = experiences.find((item) => item.id === detail);
  return (
    <>
      <PageTitle
        title="Mi experiencia"
        subtitle="Tus proyectos, voluntariados y logros también son experiencia."
        action={
          <button className="btn" onClick={() => setEdit(null)}>
            <Plus size={17} />
            Agregar experiencia
          </button>
        }
      />
      {params.get("volver") === "cv" && (
        <Link className="btn secondary" to="/app/cv">
          Volver a mi CV y continuar
        </Link>
      )}
      <GhostHelp prompt="¿Cómo puedo contar mis proyectos en el CV?" />
      <div className="experience-grid">
        {experiences.map((item) => (
          <button
            className="card experience-card"
            key={item.id}
            onClick={() => {
              setDetail(item.id);
              setRemove(false);
            }}
          >
            <span className="feature-icon">
              <BriefcaseBusiness size={24} />
            </span>
            <span className="pill lavender">{item.type}</span>
            <h2>{item.title}</h2>
            <p>{item.organization}</p>
            <small>
              {item.start} — {item.end || "Actualidad"}
            </small>
            <p className="muted line-clamp">{item.description}</p>
            <span className="strong-link">Ver experiencia →</span>
          </button>
        ))}
      </div>
      {!experiences.length && (
        <Empty
          title="Tu historia profesional empieza aquí"
          detail="Agrega tu primer proyecto, práctica o voluntariado."
          action={
            <button className="btn" onClick={() => setEdit(null)}>
              Agregar experiencia
            </button>
          }
        />
      )}
      {edit !== undefined && (
        <ExperienceEditor item={edit} onClose={() => setEdit(undefined)} />
      )}
      {selected && (
        <Modal title="Detalle de experiencia" onClose={() => setDetail(null)}>
          <span className="pill lavender">{selected.type}</span>
          <h2>{selected.title}</h2>
          <p>{selected.organization}</p>
          <small className="muted">
            {selected.start} — {selected.end || "Actualidad"}
          </small>
          <p className="preserve">{selected.description}</p>
          {remove ? (
            <div className="info">
              <p>
                ¿Eliminar «{selected.title}»? También dejará de aparecer en tu
                CV.
              </p>
              <button
                className="btn danger"
                onClick={() => {
                  setExperiences((items) =>
                    items.filter((item) => item.id !== selected.id),
                  );
                  setDetail(null);
                  notify("Experiencia eliminada.");
                }}
              >
                Confirmar eliminación
              </button>
              <button
                className="btn secondary"
                onClick={() => setRemove(false)}
              >
                Conservar experiencia
              </button>
            </div>
          ) : (
            <div className="modal-actions">
              <button
                className="btn"
                onClick={() => {
                  setDetail(null);
                  setEdit(selected);
                }}
              >
                <Pencil size={16} />
                Editar
              </button>
              <button className="btn danger" onClick={() => setRemove(true)}>
                <Trash2 size={16} />
                Eliminar
              </button>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
