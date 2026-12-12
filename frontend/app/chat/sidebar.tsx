"use client";

import Link from "next/link";
import { useRef, useState, type ChangeEvent } from "react";
import type { Conversation, DocumentMeta } from "./types";

const MAX_PDF_BYTES = 20 * 1024 * 1024;

const seedDocuments: DocumentMeta[] = [
  { id: "doc-q3", filename: "q3-report.pdf", pageCount: 24 },
  { id: "doc-onboarding", filename: "onboarding.pdf", pageCount: 12 },
];

type SidebarProps = {
  open: boolean;
  onClose: () => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
};

export default function Sidebar({
  open,
  onClose,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [documents, setDocuments] = useState<DocumentMeta[]>(seedDocuments);
  const [uploadError, setUploadError] = useState<string | null>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setUploadError("Only PDF files are supported.");
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setUploadError("PDFs must be 20 MB or smaller.");
      return;
    }

    setUploadError(null);
    setDocuments((previous) => [
      { id: crypto.randomUUID(), filename: file.name },
      ...previous.filter((document) => document.filename !== file.name),
    ]);
  }

  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col border-r border-black/[.08] bg-white shadow-xl transition-transform duration-200 dark:border-white/[.145] dark:bg-zinc-950 md:static md:z-auto md:translate-x-0 md:shadow-none ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-black/[.08] px-4 dark:border-white/[.145]">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-xs font-semibold text-background">
              LR
            </div>
            <div>
              <p className="text-sm font-semibold text-black dark:text-zinc-50">
                Linear RAG
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Document chat
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-black dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-50 md:hidden"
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
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="p-3">
          <button
            type="button"
            onClick={onNewChat}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-foreground text-sm font-medium text-background transition-opacity hover:opacity-90"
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
              <path d="M12 5v14M5 12h14" />
            </svg>
            New chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-3">
          <section aria-label="Recent chats">
            <p className="px-2 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Recent chats
            </p>
            <ul className="flex flex-col gap-1">
              {conversations.map((conversation) => {
                const isActive = conversation.id === activeConversationId;
                return (
                  <li key={conversation.id}>
                    <button
                      type="button"
                      onClick={() => onSelectConversation(conversation.id)}
                      aria-current={isActive ? "true" : undefined}
                      className={`flex w-full flex-col items-start gap-0.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                        isActive
                          ? "bg-zinc-100 dark:bg-zinc-900"
                          : "hover:bg-zinc-100 dark:hover:bg-zinc-900"
                      }`}
                    >
                      <span className="w-full truncate text-sm text-black dark:text-zinc-100">
                        {conversation.title}
                      </span>
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {conversation.updatedAt}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-label="Documents" className="mt-4">
            <div className="flex items-center justify-between px-2 pb-1 pt-2">
              <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Documents
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-[11px] font-medium text-black underline-offset-4 hover:underline dark:text-zinc-50"
              >
                Upload PDF
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            {uploadError ? (
              <p
                role="alert"
                className="mx-2 mb-1 rounded-lg bg-red-50 px-2 py-1.5 text-[11px] text-red-700 dark:bg-red-950/50 dark:text-red-300"
              >
                {uploadError}
              </p>
            ) : null}

            <ul className="flex flex-col gap-1">
              {documents.map((document) => (
                <li
                  key={document.id}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-zinc-700 dark:text-zinc-300"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 shrink-0 text-zinc-400"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                  </svg>
                  <span className="min-w-0 flex-1 truncate">
                    {document.filename}
                  </span>
                  <span className="shrink-0 text-[11px] text-zinc-400">
                    {document.pageCount ? `${document.pageCount} pp` : "new"}
                  </span>
                </li>
              ))}
            </ul>

            <p className="px-2 pt-2 text-[11px] leading-4 text-zinc-400 dark:text-zinc-500">
              Sample workspace. Uploads stay local until ingestion is wired up.
            </p>
          </section>
        </div>

        <div className="shrink-0 border-t border-black/[.08] p-3 dark:border-white/[.145]">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-black/[.08] px-3 py-2 dark:border-white/[.145]">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-black dark:text-zinc-50">
                Guest session
              </p>
              <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                Not signed in
              </p>
            </div>
            <Link
              href="/login"
              className="shrink-0 text-xs font-medium text-black underline-offset-4 hover:underline dark:text-zinc-50"
            >
              Sign in
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
