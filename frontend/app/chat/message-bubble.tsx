import type { Message } from "./types";

type MessageBubbleProps = {
  message: Message;
};

export default function MessageBubble({ message }: MessageBubbleProps) {
  if (message.role === "system") {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-amber-500/25 bg-amber-50 px-3 py-2 text-center text-xs leading-5 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
        {message.content}
      </div>
    );
  }

  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
          isUser
            ? "bg-foreground text-background"
            : "border border-black/[.08] bg-white text-zinc-800 dark:border-white/[.145] dark:bg-zinc-950 dark:text-zinc-200"
        }`}
      >
        <p
          className={`mb-1 text-[11px] font-medium ${
            isUser
              ? "text-background/70"
              : "text-zinc-500 dark:text-zinc-400"
          }`}
        >
          {isUser ? "You" : "Assistant"}
        </p>

        <p className="whitespace-pre-wrap">{message.content}</p>

        {message.citations?.length ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {message.citations.map((citation, index) => (
              <span
                key={`${citation.filename}-${citation.page}-${index}`}
                className="inline-flex items-center gap-1 rounded-full border border-black/[.08] bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-white/[.145] dark:bg-zinc-900 dark:text-zinc-300"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3 w-3"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
                [{citation.filename}, p. {citation.page}]
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
