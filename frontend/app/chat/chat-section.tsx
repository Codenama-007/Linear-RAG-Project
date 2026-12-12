"use client";

import { useState } from "react";
import ChatInput from "./chat-input";
import MessageList from "./message-list";
import type { Message } from "./types";

type ChatSectionProps = {
  title: string;
  initialMessages: Message[];
  onOpenSidebar: () => void;
};

const CONNECTION_NOTICE =
  "The chat backend is not connected yet. This is a UI preview: once the API is wired up, answers will be grounded in your uploaded PDFs and include page citations.";

export default function ChatSection({
  title,
  initialMessages,
  onOpenSidebar,
}: ChatSectionProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);

  function handleSend(content: string) {
    const question = content.trim();
    if (!question) {
      return;
    }

    setMessages((previous) => [
      ...previous,
      { id: crypto.randomUUID(), role: "user", content: question },
      { id: crypto.randomUUID(), role: "system", content: CONNECTION_NOTICE },
    ]);
  }

  return (
    <section className="flex min-w-0 flex-1 flex-col">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-black/[.08] bg-white/80 px-4 backdrop-blur dark:border-white/[.145] dark:bg-zinc-950/80 sm:px-6">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open sidebar"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/[.08] text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-black dark:border-white/[.145] dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50 md:hidden"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="h-4 w-4"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-medium text-black dark:text-zinc-50">
            {title}
          </h1>
          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
            Answers grounded in your PDFs with page citations
          </p>
        </div>

        <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-300 sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          API not connected
        </span>
      </header>

      <div className="flex-1 overflow-y-auto">
        <MessageList messages={messages} onSuggestion={handleSend} />
      </div>

      <div className="shrink-0 border-t border-black/[.08] bg-white px-4 py-4 dark:border-white/[.145] dark:bg-zinc-950 sm:px-6">
        <div className="mx-auto w-full max-w-3xl">
          <ChatInput onSend={handleSend} />
          <p className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
            Verify important details in the original PDF. Answers must cite
            their source file and page.
          </p>
        </div>
      </div>
    </section>
  );
}
