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
  triggeredChats: Set<string>;
  setChats: (chats: StoreChat[]) => void;
  setActiveChatId: (chatId: string | null) => void;
  setMessages: (messages: StoreMessage[]) => void;
  addChat: (chat: StoreChat) => void;
  addMessage: (message: StoreMessage) => void;
  clearMessages: () => void;
  markChatAsTriggered: (chatId: string) => void;
  hasChatBeenTriggered: (chatId: string) => boolean;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  chats: [],
  activeChatId: null,
  messages: [],
  triggeredChats: new Set<string>(),

  setChats: (chats) => set({ chats }),
  setActiveChatId: (chatId) => set({ activeChatId: chatId }),
  setMessages: (messages) => set({ messages }),

  addChat: (chat) => set({ chats: [chat, ...get().chats] }),
  addMessage: (message) => set({ messages: [...get().messages, message] }),
  clearMessages: () => set({ messages: [] }),

  markChatAsTriggered: (chatId) => {
    const triggered = new Set(get().triggeredChats);
    triggered.add(chatId);
    set({ triggeredChats: triggered });
  },
  hasChatBeenTriggered: (chatId) => {
    return get().triggeredChats.has(chatId);
  },
}));
