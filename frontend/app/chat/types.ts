export type MessageRole = "user" | "assistant" | "system";

export type Citation = {
  filename: string;
  page: number;
};

export type Message = {
  id: string;
  role: MessageRole;
  content: string;
  citations?: Citation[];
};

export type Conversation = {
  id: string;
  title: string;
  updatedAt: string;
};

export type DocumentMeta = {
  id: string;
  filename: string;
  pageCount?: number;
};
