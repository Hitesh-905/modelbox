import { create } from "zustand";

export interface StoreMessage {
  id: string;
  content: string;
  messageRole?: string;
  messageType?: string;
  model?: string | null;
  chatId?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface StoreChat {
  id: string;
  title: string;
  model?: string;
  userId?: string;
  messages?: StoreMessage[];
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

interface ChatStore {
  chats: StoreChat[];
  activeChatId: string | null;
  messages: StoreMessage[];
  setChats: (chats: StoreChat[]) => void;
  setActiveChatId: (chatId: string | null) => void;
  setMessages: (messages: StoreMessage[]) => void;
  addChat: (chat: StoreChat) => void;
  addMessage: (message: StoreMessage) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  chats: [],
  activeChatId: null,
  messages: [],

  setChats: (chats) => set({ chats }),
  setActiveChatId: (chatId) => set({ activeChatId: chatId }),
  setMessages: (messages) => set({ messages }),

  addChat: (chat) => set({ chats: [chat, ...get().chats] }),
  addMessage: (message) => set({ messages: [...get().messages, message] }),
  clearMessages: () => set({ messages: [] }),
}));
