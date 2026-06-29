export const BACKEND_URL = "https://winter-ai.onrender.com/api/v1";

export type Paradigm =
  | "Python"
  | "Prolog"
  | "Mercury"
  | "OCaml"
  | "LISP"
  | "C++"
  | "Schema"
  | string;

export interface ReasoningStep {
  paradigm: Paradigm;
  status: string;
  detail: string;
  latency_ms: number;
}

export interface ChatResponse {
  status: string;
  reasoning_steps: ReasoningStep[];
  final_answer: string;
}

export interface HealthResponse {
  status: string;
  brain_loaded?: boolean;
  knowledge_files?: number;
  paradigms?: number;
}

async function jfetch<T>(path: string, init?: RequestInit, timeoutMs = 8000): Promise<T> {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${BACKEND_URL}${path}`, { ...init, signal: ctrl.signal });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) {
      try {
        return (await res.json()) as T;
      } catch {
        throw new Error("Invalid JSON from backend");
      }
    }
    return (await res.text()) as unknown as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("Request timed out after 8 seconds");
    }
    if (error instanceof Error) throw error;
    throw new Error("Backend request failed");
  } finally {
    clearTimeout(id);
  }
}

export const api = {
  health: () => jfetch<HealthResponse>("/health", { method: "GET" }, 8000),
  listKnowledge: () => jfetch<unknown>("/knowledge/list"),
  getKnowledgeFile: (name: string) =>
    jfetch<string>(`/knowledge/${encodeURIComponent(name)}`),
  getBrain: () => jfetch<string>("/brain"),
  updateBrain: (content: string) =>
    jfetch<{ status: string }>("/brain/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    }),
  uploadKnowledge: async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return jfetch<{ status: string; filename?: string }>("/knowledge/upload", {
      method: "POST",
      body: fd,
    });
  },
  chat: (prompt: string, chat_id: string, lang: "en" | "fr" | "rw") =>
    jfetch<ChatResponse>(
      "/chats/message",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, chat_id, lang }),
      },
      8000,
    ),
};

export function normalizeKnowledgeList(raw: unknown): string[] {
  const toName = (item: unknown): string | null => {
    if (typeof item === "string") return item;
    if (item && typeof item === "object") {
      const o = item as Record<string, unknown>;
      if (typeof o.name === "string") return o.name;
      if (typeof o.filename === "string") return o.filename;
      if (typeof o.file === "string") return o.file;
    }
    return null;
  };
  let arr: unknown[] | null = null;
  if (Array.isArray(raw)) arr = raw;
  else if (raw && typeof raw === "object") {
    const o = raw as Record<string, unknown>;
    if (Array.isArray(o.files)) arr = o.files;
    else if (Array.isArray(o.knowledge)) arr = o.knowledge;
  }
  if (!arr) return [];
  return arr.map(toName).filter((s): s is string => !!s);
}