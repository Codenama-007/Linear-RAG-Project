"use client";

import { useState } from "react";
import ChatSection from "./chat-section";
import Sidebar from "./sidebar";
import type { Conversation, Message } from "./types";

const conversations: Conversation[] = [
  {
    id: "demo-q3",
    title: "Q3 results walkthrough",
    updatedAt: "2h ago",
  },
  {
    id: "demo-onboarding",
    title: "Onboarding checklist",
    updatedAt: "Yesterday",
  },
];

const conversationMessages: Record<string, Message[]> = {
  "demo-q3": [
    {
      id: "demo-q3-1",
      role: "user",
      content: "What drove the revenue increase in Q3?",
    },
    {
      id: "demo-q3-2",
      role: "assistant",
      content:
        "Revenue grew 18% quarter over quarter. Enterprise renewals accounted for roughly two thirds of the increase, helped by a shorter sales cycle.\n\nThis is sample content that shows how grounded answers and citations will look once the chat API is connected.",
      citations: [
        { filename: "q3-report.pdf", page: 4 },
        { filename: "q3-report.pdf", page: 7 },
      ],
    },
  ],
  "demo-onboarding": [
    {
      id: "demo-onboarding-1",
      role: "user",
      content: "Which steps does a new analyst complete in week one?",
    },
    {
      id: "demo-onboarding-2",
      role: "assistant",
      content:
        "Week one covers workspace setup, a security briefing, and shadowing two document review sessions.\n\nThis is sample content used to preview the chat layout.",
      citations: [{ filename: "onboarding.pdf", page: 2 }],
    },
  ],
};

export default function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);

  const activeConversation =
    conversations.find((item) => item.id === activeConversationId) ?? null;
  const messages = activeConversationId
    ? conversationMessages[activeConversationId] ?? []
    : [];

  function handleSelectConversation(id: string) {
    setActiveConversationId(id);
    setSidebarOpen(false);
  }

  function handleNewChat() {
    setActiveConversationId(null);
    setSidebarOpen(false);
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-zinc-50 dark:bg-black">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
      />
      <ChatSection
        key={activeConversationId ?? "new-chat"}
        title={activeConversation?.title ?? "New chat"}
        initialMessages={messages}
        onOpenSidebar={() => setSidebarOpen(true)}
      />
    </div>
  );
}
