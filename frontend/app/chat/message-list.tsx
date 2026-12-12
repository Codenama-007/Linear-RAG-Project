"use client";

import { useEffect, useRef } from "react";
import MessageBubble from "./message-bubble";
import type { Message } from "./types";

const suggestions = [
  "Summarize the key findings",
  "What are the main risks?",
  "Find every mention of revenue",
];

type MessageListProps = {
  messages: Message[];
  onSuggestion: (question: string) => void;
};

export default function MessageList({
  messages,
  onSuggestion,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex min-h-full flex-col items-center justify-center px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-black/[.08] bg-white text-zinc-500 dark:border-white/[.145] dark:bg-zinc-950 dark:text-zinc-400">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
          </svg>
        </div>
        <h2 className="mt-4 text-lg font-semibold text-black dark:text-zinc-50">
          Ask your documents
        </h2>
        <p className="mt-1 max-w-md text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          Upload a PDF, then ask a question. Answers will only use your
          documents and will cite the file and page.
        </p>

        <div className="mt-6 flex max-w-xl flex-wrap items-center justify-center gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onSuggestion(suggestion)}
              className="rounded-full border border-black/[.08] bg-white px-3 py-1.5 text-sm text-zinc-700 transition-colors hover:border-black/20 hover:text-black dark:border-white/[.145] dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-white/30 dark:hover:text-zinc-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
