import React, { useCallback, useEffect, useRef, useState } from "react";
import { Plus, RefreshCw, Send } from "lucide-react";
import { api, type ChatResponse, type ReasoningStep } from "./api";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  pending?: boolean;
  error?: boolean;
  prompt?: string;
  reasoning?: ReasoningStep[];
};

type Chat = {
  id: string;
  title: string;
  messages: Message[];
};

function uid(prefix: string) {
  return `${prefix}${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

function createChat(): Chat {
  return { id: uid("chat_"), title: "New chat", messages: [] };
}

const INITIAL_CHAT: Chat = { id: "chat_initial", title: "New chat", messages: [] };

function getErrorMessage(error: unknown) {
  if (error instanceof DOMException && error.name === "AbortError") return "Request timed out.";
  if (error instanceof Error && error.message) return error.message;
  return "Could not reach Winter.";
}

function WinterAppInner() {
  const [chats, setChats] = useState<Chat[]>([INITIAL_CHAT]);
  const [activeChatId, setActiveChatId] = useState(INITIAL_CHAT.id);
  const [retryingMessageId, setRetryingMessageId] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sendingRef = useRef(false);
  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? chats[0];

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [activeChat?.messages.length]);

  const updateActiveChat = useCallback(
    (updater: (chat: Chat) => Chat) => {
      setChats((previous) => {
        const targetId = previous.some((chat) => chat.id === activeChatId) ? activeChatId : previous[0]?.id;
        return previous.map((chat) => (chat.id === targetId ? updater(chat) : chat));
      });
    },
    [activeChatId],
  );

  const createNewChat = useCallback(() => {
    const chat = createChat();
    setChats((previous) => [chat, ...previous]);
    setActiveChatId(chat.id);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  const sendPrompt = useCallback(
    async (prompt: string, retryAssistantId?: string) => {
      const trimmed = prompt.trim();
      if (!trimmed || sendingRef.current) return;

      sendingRef.current = true;
      const assistantId = retryAssistantId ?? uid("assistant_");

      if (retryAssistantId) {
        setRetryingMessageId(retryAssistantId);
        updateActiveChat((chat) => ({
          ...chat,
          messages: chat.messages.map((message) =>
            message.id === retryAssistantId
              ? { ...message, content: "Thinking...", pending: true, error: false, reasoning: undefined }
              : message,
          ),
        }));
      } else {
        const userMessage: Message = { id: uid("user_"), role: "user", content: trimmed };
        const assistantMessage: Message = {
          id: assistantId,
          role: "assistant",
          content: "Thinking...",
          pending: true,
          prompt: trimmed,
        };
        updateActiveChat((chat) => ({
          ...chat,
          title: chat.messages.length === 0 ? trimmed.slice(0, 48) : chat.title,
          messages: [...chat.messages, userMessage, assistantMessage],
        }));
        if (inputRef.current) inputRef.current.value = "";
      }

      try {
        const response: ChatResponse = await api.chat(trimmed, activeChatId, "en");
        updateActiveChat((chat) => ({
          ...chat,
          messages: chat.messages.map((message) =>
            message.id === assistantId
              ? {
                  ...message,
                  content: response.final_answer || "Winter returned an empty reply.",
                  pending: false,
                  error: false,
                  reasoning: Array.isArray(response.reasoning_steps) ? response.reasoning_steps : [],
                }
              : message,
          ),
        }));
      } catch (error) {
        const detail = getErrorMessage(error);
        updateActiveChat((chat) => ({
          ...chat,
          messages: chat.messages.map((message) =>
            message.id === assistantId
              ? {
                  ...message,
                  content: `Could not reach Winter. ${detail}`,
                  pending: false,
                  error: true,
                  prompt: trimmed,
                }
              : message,
          ),
        }));
      } finally {
        sendingRef.current = false;
        setRetryingMessageId(null);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    },
    [activeChatId, updateActiveChat],
  );

  const submit = useCallback(
    (event?: React.FormEvent) => {
      event?.preventDefault();
      void sendPrompt(inputRef.current?.value ?? "");
    },
    [sendPrompt],
  );

  return (
    <div className="flex h-screen min-h-screen w-full overflow-hidden bg-background text-foreground">
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="shrink-0 border-b border-border bg-background px-4 py-3">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <div>
              <h1 className="text-base font-semibold tracking-wide text-foreground">Winter AI</h1>
              <p className="text-xs text-muted-foreground">Text-only chat connected to the live backend</p>
            </div>
            <button
              type="button"
              onClick={createNewChat}
              className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-muted-foreground transition hover:bg-secondary hover:text-secondary-foreground"
            >
              <Plus size={15} />
              New chat
            </button>
          </div>
        </header>

        <section ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-6 pb-32">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
            {activeChat.messages.length === 0 ? (
              <div className="py-16 text-center">
                <div className="text-2xl font-semibold text-foreground">Ask Winter anything.</div>
                <p className="mt-2 text-sm text-muted-foreground">The input below is ready now.</p>
              </div>
            ) : (
              activeChat.messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  retrying={retryingMessageId === message.id}
                  onRetry={() => message.prompt && void sendPrompt(message.prompt, message.id)}
                />
              ))
            )}
          </div>
        </section>

        <div className="fixed inset-x-0 bottom-0 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
          <form onSubmit={submit} className="mx-auto flex max-w-3xl items-center gap-2">
            <input
              ref={inputRef}
              placeholder="Message Winter AI..."
              aria-label="Message Winter AI"
              className="h-12 min-w-0 flex-1 rounded-md border border-input bg-card px-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/30"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

function MessageBubble({
  message,
  retrying,
  onRetry,
}: {
  message: Message;
  retrying: boolean;
  onRetry: () => void;
}) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[88%] rounded-lg border px-4 py-3 text-sm leading-6 ${
          isUser
            ? "border-primary/25 bg-primary text-primary-foreground"
            : message.error
              ? "border-destructive/50 bg-card text-foreground"
              : "border-border bg-card text-card-foreground"
        }`}
      >
        <div className="whitespace-pre-wrap break-words">{message.content}</div>
        {message.error && (
          <button
            type="button"
            onClick={onRetry}
            disabled={retrying}
            className="mt-3 inline-flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-secondary disabled:opacity-50"
          >
            <RefreshCw size={13} className={retrying ? "animate-spin" : ""} />
            {retrying ? "Retrying..." : "Tap to retry"}
          </button>
        )}
        {!message.pending && !message.error && message.reasoning && message.reasoning.length > 0 && (
          <details className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
            <summary className="cursor-pointer text-foreground">Reasoning steps</summary>
            <ol className="mt-2 list-decimal space-y-2 pl-4">
              {message.reasoning.map((step, index) => (
                <li key={`${step.paradigm}-${index}`}>
                  <div className="font-medium text-foreground">{step.paradigm}</div>
                  <div>{step.status}</div>
                  {step.detail && <div className="whitespace-pre-wrap">{step.detail}</div>}
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>
    </div>
  );
}

class WinterErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Winter AI crash:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4 text-center text-foreground">
          <div>
            <div className="text-lg font-semibold">Something went wrong — Reload</div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function WinterApp() {
  return (
    <WinterErrorBoundary>
      <WinterAppInner />
    </WinterErrorBoundary>
  );
}