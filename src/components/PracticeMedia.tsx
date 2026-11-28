import { useEffect, useRef, useState } from "react";
import { Mic, Video } from "lucide-react";
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult:
    | ((event: {
        results: { isFinal: boolean; 0: { transcript: string } }[];
        resultIndex: number;
      }) => void)
    | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
};
type RecognitionWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
export default function PracticeMedia({
  onTranscript,
}: {
  onTranscript: (text: string) => void;
}) {
  const [listening, setListening] = useState(false);
  const [camera, setCamera] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const recognition = useRef<Recognition | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const alive = useRef(true);
  const requestVersion = useRef(0);
  const callback = useRef(onTranscript);
  callback.current = onTranscript;
  const RecognitionAPI =
    (window as RecognitionWindow).SpeechRecognition ||
    (window as RecognitionWindow).webkitSpeechRecognition;
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      requestVersion.current++;
      recognition.current?.abort();
      stream.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);
  useEffect(() => {
    if (video.current) video.current.srcObject = stream.current;
  }, [camera]);
  function toggleDictation() {
    if (listening) {
      recognition.current?.stop();
      return;
    }
    if (!RecognitionAPI) return;
    setError("");
    const instance = new RecognitionAPI();
    recognition.current = instance;
    instance.lang = "es-PE";
    instance.continuous = true;
    instance.interimResults = false;
    instance.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++)
        if (
          event.results[i].isFinal &&
          alive.current &&
          recognition.current === instance
        )
          callback.current(event.results[i][0].transcript);
    };
    instance.onend = () => {
      if (alive.current) setListening(false);
    };
    instance.onerror = (event) => {
      if (alive.current) {
        setListening(false);
        setError(
          event.error === "not-allowed"
            ? "El micrófono no está autorizado. Puedes seguir escribiendo tu respuesta."
            : "No se pudo transcribir. Revisa tu conexión o continúa por escrito.",
        );
      }
    };
    try {
      instance.start();
      setListening(true);
    } catch {
      setError("El dictado no pudo iniciarse. Puedes continuar por escrito.");
    }
  }
  async function toggleCamera() {
    if (camera) {
      stream.current?.getTracks().forEach((track) => track.stop());
      stream.current = null;
      setCamera(false);
      return;
    }
    setPending(true);
    setError("");
    const version = ++requestVersion.current;
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 360 },
        audio: false,
      });
      if (!alive.current || version !== requestVersion.current) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = media;
      setCamera(true);
    } catch {
      if (alive.current && version === requestVersion.current)
        setError(
          "No se pudo abrir la cámara. Revisa los permisos o continúa sin video.",
        );
    } finally {
      if (alive.current && version === requestVersion.current)
        setPending(false);
    }
  }
  return (
    <details
      className="practice-media"
      onToggle={(event) => {
        if (!event.currentTarget.open) {
          requestVersion.current++;
          recognition.current?.abort();
          recognition.current = null;
          stream.current?.getTracks().forEach((track) => track.stop());
          stream.current = null;
          setCamera(false);
          setListening(false);
          setPending(false);
        }
      }}
    >
      <summary>Ensayar con voz o cámara (opcional)</summary>
      <p className="field-hint">
        El dictado depende del navegador y puede enviar audio a su servicio de
        transcripción. Actívalo solo si deseas usarlo y revisa el texto antes de
        continuar. La cámara muestra un ensayo local: no graba ni inicia una
        videollamada.
      </p>
      <div className="inline-buttons">
        <button
          type="button"
          className="btn secondary small"
          disabled={!RecognitionAPI}
          onClick={toggleDictation}
        >
          <Mic size={16} />
          {listening ? "Detener dictado" : "Dictar respuesta"}
        </button>
        <button
          type="button"
          className="btn secondary small"
          disabled={pending || !navigator.mediaDevices?.getUserMedia}
          onClick={() => void toggleCamera()}
        >
          <Video size={16} />
          {pending
            ? "Abriendo cámara…"
            : camera
              ? "Apagar cámara"
              : "Ensayar con cámara"}
        </button>
      </div>
      {!RecognitionAPI && (
        <p className="field-hint">
          Este navegador no admite dictado. Puedes escribir y usar la revisión
          ortográfica del navegador.
        </p>
      )}
      {listening && (
        <p role="status">Escuchando… Detén el dictado antes de continuar.</p>
      )}
      {camera && (
        <video
          className="practice-video"
          ref={video}
          autoPlay
          muted
          playsInline
          aria-label="Vista previa local de la cámara"
        />
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </details>
  );
}
