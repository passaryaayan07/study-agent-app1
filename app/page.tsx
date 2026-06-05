"use client";

import { useEffect, useRef, useState } from "react";

import { parseConceptProgress } from "@/lib/parse-concept-progress";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  subject?: string;
  concept?: string;
  isStreaming?: boolean;
  saved?: boolean;
  saving?: boolean;
}

function createId() {
  return crypto.randomUUID();
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    const userMessage = input.trim();
    if (!userMessage || isLoading) {
      return;
    }

    setInput("");
    setIsLoading(true);

    const userEntry: Message = {
      id: createId(),
      role: "user",
      content: userMessage,
    };

    const assistantId = createId();
    const assistantEntry: Message = {
      id: assistantId,
      role: "assistant",
      content: "",
      isStreaming: true,
    };

    setMessages((current) => [...current, userEntry, assistantEntry]);

    try {
      const detectResponse = await fetch("/api/detect-concept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userMessage }),
      });

      if (!detectResponse.ok) {
        throw new Error("Failed to detect concept");
      }

      const { subject = "", concept = "" } = await detectResponse.json();

      if (subject && concept) {
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantId ? { ...message, subject, concept } : message,
          ),
        );
      }

      const chatResponse = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userMessage, subject, concept }),
      });

      if (!chatResponse.ok || !chatResponse.body) {
        throw new Error("Failed to get chat response");
      }

      const reader = chatResponse.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantId
              ? { ...message, content: message.content + chunk }
              : message,
          ),
        );
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Something went wrong";

      setMessages((current) =>
        current.map((entry) =>
          entry.id === assistantId
            ? { ...entry, content: `Error: ${message}` }
            : entry,
        ),
      );
    } finally {
      setMessages((current) =>
        current.map((entry) =>
          entry.id === assistantId ? { ...entry, isStreaming: false } : entry,
        ),
      );
      setIsLoading(false);
    }
  }

  async function handleSaveProgress(message: Message) {
    if (!message.subject || !message.concept || message.saving || message.saved) {
      return;
    }

    setMessages((current) =>
      current.map((entry) =>
        entry.id === message.id ? { ...entry, saving: true } : entry,
      ),
    );

    try {
      const progress = parseConceptProgress(message.content);

      const response = await fetch("/api/save-concept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: message.subject,
          concept: message.concept,
          ...progress,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save progress");
      }

      setMessages((current) =>
        current.map((entry) =>
          entry.id === message.id
            ? { ...entry, saving: false, saved: true }
            : entry,
        ),
      );
    } catch {
      setMessages((current) =>
        current.map((entry) =>
          entry.id === message.id ? { ...entry, saving: false } : entry,
        ),
      );
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-6 py-4">
        <h1 className="text-lg font-semibold tracking-tight">Study Agent</h1>
        <p className="text-sm text-zinc-400">
          Ask about any concept and track your progress.
        </p>
      </header>

      <main className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-6 sm:px-6">
          {messages.length === 0 ? (
            <div className="flex h-full min-h-[40vh] items-center justify-center">
              <p className="max-w-md text-center text-sm text-zinc-500">
                Start a conversation. Try something like &ldquo;Explain
                recursion in computer science&rdquo;.
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] ${
                    message.role === "user" ? "" : "space-y-2"
                  }`}
                >
                  <div
                    className={`whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "bg-blue-900 text-blue-50"
                        : "border border-zinc-800 bg-zinc-900 text-zinc-100 shadow-sm"
                    }`}
                  >
                    {message.content ||
                      (message.role === "assistant" && message.isStreaming
                        ? "Thinking..."
                        : "")}
                  </div>

                  {message.role === "assistant" &&
                    message.subject &&
                    message.concept &&
                    message.content &&
                    !message.isStreaming && (
                      <button
                        type="button"
                        onClick={() => void handleSaveProgress(message)}
                        disabled={message.saving || message.saved}
                        className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {message.saved
                          ? "Progress saved"
                          : message.saving
                            ? "Saving..."
                            : "Save progress"}
                      </button>
                    )}
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        <form
          className="border-t border-zinc-800 bg-zinc-950 px-4 py-4 sm:px-6"
          onSubmit={(event) => {
            event.preventDefault();
            void handleSend();
          }}
        >
          <div className="mx-auto flex max-w-3xl gap-3">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about a concept..."
              rows={2}
              disabled={isLoading}
              className="flex-1 resize-none rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="self-end rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Send
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
