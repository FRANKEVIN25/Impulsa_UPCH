import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Send, Sparkles } from "lucide-react";
import { Modal, asset } from "./UI";
import { useApp } from "../context/AppContext";
import { useLocalState } from "../hooks/useLocalState";
import { localGuidance } from "../utils/assistant.mjs";

type Message = { role: "user" | "assistant"; text: string; mode?: string };
const connected = import.meta.env.VITE_AI_MODE === "connected";
const initial: Message[] = [
  {
    role: "assistant",
    text: connected
      ? "¡Hola! Soy Ghost. Puedo ayudarte a preparar tu CV, comparar ofertas y practicar entrevistas. Antes de enviar una consulta, revisa abajo qué información se compartirá con el servicio de IA."
      : "¡Hola! Soy Ghost. Puedo ayudarte a preparar tu CV, comparar ofertas y practicar entrevistas. En esta demostración uso guías locales y conozco la sección en la que estás.",
    mode: connected ? "IA conectada" : "Guía local",
  },
];
export function GhostChat({
  prompt = "",
  context = "",
}: {
  prompt?: string;
  context?: string;
}) {
  const { profile } = useApp();
  const location = useLocation();
  const [messages, setMessages] = useLocalState<Message[]>(
    "ghost-messages",
    initial,
  );
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lastPrompt = useRef("");
  const bottom = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  const controller = useRef<AbortController | null>(null);
  const lock = useRef(false);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      controller.current?.abort();
    };
  }, []);
  async function send(value: string) {
    const text = value.trim();
    if (!text || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setInput("");
    const next: Message[] = [
      ...messages,
      { role: "user" as const, text },
    ].slice(-40);
    setMessages(next);
    const requestContext = {
      route: location.pathname,
      career: profile.career,
      skills: profile.skills,
      selection: context.slice(0, 6000),
    };
    try {
      let answer: string;
      if (connected) {
        controller.current = new AbortController();
        const timeout = setTimeout(() => controller.current?.abort(), 25000);
        try {
          const response = await fetch("/api/assistant", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              messages: next.slice(-12),
              context: requestContext,
            }),
            signal: controller.current.signal,
          });
          if (!response.ok)
            throw new Error(
              "No se pudo conectar a la IA. Tu consulta sigue guardada; vuelve a intentarlo.",
            );
          const data = await response.json();
          if (typeof data.text !== "string" || !data.text.trim())
            throw new Error("La respuesta llegó vacía. Vuelve a intentarlo.");
          answer = data.text;
        } finally {
          clearTimeout(timeout);
        }
      } else answer = localGuidance(text, requestContext);
      if (alive.current)
        setMessages(
          (current) =>
            [
              ...current,
              {
                role: "assistant",
                text: answer,
                mode: connected
                  ? "IA conectada"
                  : "Guía local · reglas y plantillas",
              },
            ].slice(-40) as Message[],
        );
    } catch (cause) {
      if (alive.current) {
        setError(
          cause instanceof Error
            ? cause.message
            : "No se pudo obtener la respuesta.",
        );
        setInput(text);
      }
    } finally {
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  }
  useEffect(() => {
    let cancelled = false;
    if (prompt && lastPrompt.current !== prompt)
      queueMicrotask(() => {
        if (!cancelled && lastPrompt.current !== prompt) {
          lastPrompt.current = prompt;
          void send(prompt);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [prompt]);
  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "auto", block: "nearest" });
  }, [messages, busy]);
  return (
    <div className="assistant-layout card ghost-chat">
      <div className="assistant-header">
        <img src={asset("87784.png")} alt="Ghost" />
        <div>
          <strong>Ghost</strong>
          <small>
            {connected ? "IA conectada" : "Guía local · IA real desactivada"}
          </small>
        </div>
        <Sparkles size={21} />
      </div>
      <p className="ghost-context">
        Ayuda para {location.pathname.split("/").pop() || "comenzar"}.{" "}
        {connected
          ? "Al enviar, se comparte tu consulta, carrera, habilidades y el texto que elegiste revisar con el servicio de IA."
          : "Tus consultas permanecen en este navegador."}
      </p>
      <div
        className="chat-messages"
        role="log"
        aria-label="Conversación con Ghost"
        aria-live="polite"
      >
        {messages.map((message, index) => (
          <div key={index} className={"chat-bubble " + message.role}>
            <small>
              {message.role === "user" ? "Tú" : message.mode || "Ghost"}
            </small>
            <p className="preserve">{message.text}</p>
          </div>
        ))}
        {busy && <p role="status">Preparando orientación…</p>}
        <div ref={bottom} />
      </div>
      <div className="chat-suggestions">
        {[
          "Mejora mi CV",
          "Practicar entrevista",
          "Buscar prácticas",
          "¿Dónde se guardan mis datos?",
        ].map((text) => (
          <button
            className="pill"
            key={text}
            disabled={busy}
            onClick={() => void send(text)}
          >
            {text}
          </button>
        ))}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <form
        className="chat-form"
        onSubmit={(event) => {
          event.preventDefault();
          void send(input);
        }}
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          aria-label="Mensaje para Ghost"
          placeholder="¿En qué te ayudo?"
          maxLength={2000}
        />
        <button
          className="btn"
          aria-label="Enviar mensaje"
          disabled={busy || !input.trim()}
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
export function GhostLauncher() {
  const { ghost, setGhost, askGhost } = useApp();
  const location = useLocation();
  if (location.pathname === "/app/asistente") return null;
  return (
    <>
      <button
        className="ghost-launcher"
        onClick={() => askGhost()}
        aria-label="Abrir Ghost, asistente"
        aria-haspopup="dialog"
      >
        <img src={asset("87784.png")} alt="" />
        <span>
          Ghost <small>¿Te ayudo?</small>
        </span>
      </button>
      {ghost && (
        <Modal title="Ghost, tu asistente" onClose={() => setGhost(null)}>
          <GhostChat prompt={ghost.prompt} context={ghost.context} />
        </Modal>
      )}
    </>
  );
}
export function GhostHelp({
  prompt,
  context = "",
  label = "Pedir orientación a Ghost",
}: {
  prompt: string;
  context?: string;
  label?: string;
}) {
  const { askGhost } = useApp();
  return (
    <button
      type="button"
      className="text-button ghost-help"
      onClick={() => askGhost(prompt, context)}
    >
      <Sparkles size={16} />
      {label}
    </button>
  );
}
