"use client";

import { PaperAirplaneIcon } from "@heroicons/react/24/solid";
import Link from "next/link";
import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";

type ChatRole = "user" | "assistant";

type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleNewConversation = () => {
    if (controllerRef.current) {
      controllerRef.current.abort();
      controllerRef.current = null;
    }

    setMessages([]);
    setInput("");
    setError(null);
    setIsLoading(false);
  };

  const handleStop = () => {
    if (controllerRef.current) {
      controllerRef.current.abort();
      controllerRef.current = null;
      setIsLoading(false);
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const prompt = input.trim();
    if (!prompt || isLoading) return;

    setError(null);

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: prompt,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => null);
        throw new Error(
          errorPayload?.error || "Aurora could not complete the request."
        );
      }

      const data = await response.json();
      const answer = (data?.message as string | undefined)?.trim();

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content:
            answer && answer.length > 0
              ? answer
              : "I wasn't able to generate a response. Please try again.",
        },
      ]);
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        setError("Response stopped.");
      } else {
        setError(
          (err as Error).message ||
            "Something went wrong while generating a response."
        );
      }
    } finally {
      setIsLoading(false);
      controllerRef.current = null;
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }

    if (event.key === "Escape") {
      handleStop();
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-zinc-100">
      <header className="border-b border-white/10 bg-black/40 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              Aurora Assistant
            </h1>
            <p className="text-sm text-zinc-400">
              A conversational AI agent powered by OpenAI.
            </p>
          </div>
          <nav className="flex items-center gap-3 text-sm text-zinc-400">
            <button
              type="button"
              onClick={handleNewConversation}
              className="rounded-full border border-white/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-zinc-300 transition hover:border-emerald-500 hover:text-emerald-300"
            >
              New Chat
            </button>
            <Link
              href="https://platform.openai.com/docs"
              className="transition hover:text-zinc-100"
              target="_blank"
              rel="noreferrer"
            >
              Docs
            </Link>
            <Link
              href="https://vercel.com/templates/ai"
              className="transition hover:text-zinc-100"
              target="_blank"
              rel="noreferrer"
            >
              Templates
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex h-full flex-1 justify-center px-3 py-10 sm:px-6">
        <div className="flex w-full max-w-4xl flex-1 flex-col overflow-hidden rounded-3xl border border-white/10 bg-black/30 shadow-2xl shadow-black/50 backdrop-blur-md">
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-8 sm:px-10">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center text-zinc-400">
                <div className="rounded-full border border-white/10 px-4 py-1 text-xs uppercase tracking-[0.2em] text-zinc-500">
                  Start a conversation
                </div>
                <h2 className="text-2xl font-medium tracking-tight text-zinc-100">
                  Ask anything. Stay curious.
                </h2>
                <p className="max-w-md text-sm leading-6 text-zinc-400">
                  Use the text box below to chat with the assistant. Press{" "}
                  <kbd className="rounded border border-white/10 bg-white/5 px-2 py-1 text-xs font-semibold text-zinc-200">
                    Enter
                  </kbd>{" "}
                  to send, or hold{" "}
                  <kbd className="rounded border border-white/10 bg-white/5 px-2 py-1 text-xs font-semibold text-zinc-200">
                    Shift
                  </kbd>{" "}
                  for a new line. Press{" "}
                  <kbd className="rounded border border-white/10 bg-white/5 px-2 py-1 text-xs font-semibold text-zinc-200">
                    Esc
                  </kbd>{" "}
                  to stop a response in progress.
                </p>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex flex-col ${
                    message.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div className="mb-1 text-xs uppercase tracking-[0.2em] text-zinc-500">
                    {message.role === "user" ? "You" : "Aurora"}
                  </div>
                  <div
                    className={`max-w-[85%] rounded-3xl px-5 py-4 text-sm leading-6 shadow-lg shadow-black/40 whitespace-pre-wrap ${
                      message.role === "user"
                        ? "bg-gradient-to-br from-emerald-500 to-teal-500 text-white"
                        : "bg-white/5 text-zinc-100 ring-1 ring-white/10"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))
            )}
            {isLoading && (
              <div className="flex flex-col items-start gap-2">
                <div className="rounded-full border border-emerald-500/40 px-4 py-1 text-xs uppercase tracking-[0.2em] text-emerald-300/90">
                  Aurora
                </div>
                <div className="flex items-center gap-2 rounded-3xl bg-white/5 px-4 py-3 text-xs font-medium text-zinc-300">
                  <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  Thinking…
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-white/10 bg-black/40 p-6 backdrop-blur">
            <form
              ref={formRef}
              onSubmit={onSubmit}
              className="flex flex-col gap-3 sm:flex-row sm:items-end"
            >
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={onKeyDown}
                rows={Math.min(8, Math.max(3, input.split("\n").length))}
                placeholder="Type your message..."
                className="w-full resize-none rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-100 shadow-inner shadow-black/40 outline-none transition focus:border-emerald-500 focus:bg-black/50"
              />
              <div className="flex items-center gap-2 sm:self-end">
                {isLoading && (
                  <button
                    type="button"
                    onClick={handleStop}
                    className="rounded-full border border-white/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-zinc-300 transition hover:border-emerald-500 hover:text-emerald-300"
                  >
                    Stop
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/40 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>{isLoading ? "Thinking…" : "Send"}</span>
                  <PaperAirplaneIcon className="h-4 w-4" />
                </button>
              </div>
            </form>
            {error && (
              <p className="mt-3 text-xs text-rose-300">
                {error} Try again or start a new chat.
              </p>
            )}
            <p className="mt-3 text-xs text-zinc-500">
              Responses may be inaccurate. Please verify critical information.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
