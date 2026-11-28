import { PageTitle } from "../components/UI";
import { GhostChat } from "../components/Ghost";
export default function Assistant() {
  return (
    <>
      <PageTitle
        title="Ghost, tu asistente"
        subtitle="Orientación disponible durante toda tu preparación."
      />
      <GhostChat />
    </>
  );
}
