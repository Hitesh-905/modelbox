"use client";

import { Fragment, useState, useMemo, useEffect, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useSearchParams, useRouter } from "next/navigation";
import { RotateCcw, StopCircle } from "lucide-react";

import { useGetChatById } from "@/modules/chat/hooks/chat";
import { useAIModels } from "@/modules/ai-agent/hook/ai-agent";
import { useChatStore } from "@/modules/chat/store/chat-store";
import { ModelSelector } from "@/modules/chat/components/model-selector";
import { Spinner } from "@/components/ui/spinner";

import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent } from "@/components/ai-elements/message";
import { Response } from "@/components/ai-elements/response";
import {
  Reasoning,
  ReasoningTrigger,
  ReasoningContent,
} from "@/components/ai-elements/reasoning";
import {
  PromptInput,
  PromptInputBody,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  PromptInputButton,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";

interface MessageWithFormProps {
  chatId: string;
}

interface UIMessageLike {
  id: string;
  role: string;
  parts: Array<{ type: string; text?: string; [key: string]: unknown }>;
  createdAt?: string | Date;
}

const MessageWithForm = ({ chatId }: MessageWithFormProps) => {
  const { data: models, isPending: isModelLoading } = useAIModels();
  const { data, isPending } = useGetChatById(chatId);
  const { hasChatBeenTriggered, markChatAsTriggered } = useChatStore();

  const [selectedModel, setSelectedModel] = useState<string | null>(
    data?.data?.model || null
  );
  const [input, setInput] = useState("");

  const hasAutoTriggered = useRef(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const shouldAutoTrigger = searchParams.get("autoTrigger") === "true";

  // 1. Format database messages into AI SDK UI format
  const initialMessages = useMemo<UIMessageLike[]>(() => {
    if (!data?.data?.messages) return [];

    return data.data.messages
      .filter((msg) => msg.content && msg.content.trim() !== "" && msg.id)
      .map((msg) => {
        try {
          const parts = JSON.parse(msg.content);
          return {
            id: msg.id,
            role: msg.messageRole.toLowerCase(),
            parts: Array.isArray(parts)
              ? parts
              : [{ type: "text", text: msg.content }],
            createdAt: msg.createdAt,
          };
        } catch {
          return {
            id: msg.id,
            role: msg.messageRole.toLowerCase(),
            parts: [{ type: "text", text: msg.content }],
            createdAt: msg.createdAt,
          };
        }
      });
  }, [data]);

  // 2. Initialize Vercel AI SDK useChat hook
  const { stop, messages, status, error, sendMessage, regenerate } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });

  // Auto-select the chat's saved model once loaded
  useEffect(() => {
    if (data?.data?.model && !selectedModel) {
      setSelectedModel(data.data.model);
    }
  }, [data, selectedModel]);

  // Auto-trigger AI stream for newly created chats (?autoTrigger=true)
  useEffect(() => {
    if (
      !shouldAutoTrigger ||
      hasAutoTriggered.current ||
      hasChatBeenTriggered(chatId) ||
      !selectedModel ||
      initialMessages.length === 0
    ) {
      return;
    }

    const lastMessage = initialMessages[initialMessages.length - 1];

    // Only auto-trigger if the latest message is from the user
    if (lastMessage.role !== "user") {
      return;
    }

    // Mark as triggered in both ref and Zustand store to prevent duplicates
    hasAutoTriggered.current = true;
    markChatAsTriggered(chatId);

    // Trigger the stream without duplicating the user message in the DB
    sendMessage(
      { text: "" },
      {
        body: {
          model: selectedModel,
          chatId,
          skipUserMessage: true,
        },
      }
    );

    // Remove ?autoTrigger=true from the URL without scrolling
    router.replace(`/chat/${chatId}`, { scroll: false });
  }, [
    shouldAutoTrigger,
    chatId,
    selectedModel,
    initialMessages,
    hasChatBeenTriggered,
    markChatAsTriggered,
    sendMessage,
    router,
  ]);

  // 3. Merge persisted DB messages with live optimistic messages (hide empty & deduplicate refetched overlap)
  const messagesToRender = useMemo<UIMessageLike[]>(() => {
    const hasRenderableContent = (msg: UIMessageLike) =>
      (msg.parts || []).some(
        (p) =>
          (p.type === "text" || p.type === "reasoning") &&
          typeof p.text === "string" &&
          p.text.trim().length > 0
      );

    const getSignature = (msg: UIMessageLike) => {
      const content = (msg.parts || [])
        .filter(
          (p) =>
            (p.type === "text" || p.type === "reasoning") &&
            typeof p.text === "string"
        )
        .map((p) => `${p.type}:${(p.text || "").trim()}`)
        .join("|");
      return `${msg.role}|${content}`;
    };

    const nonEmptyInitial = initialMessages.filter(hasRenderableContent);
    const seenIds = new Set(nonEmptyInitial.map((m) => m.id));
    const liveMessages = (messages as unknown as UIMessageLike[]).filter(
      (msg) => hasRenderableContent(msg) && !seenIds.has(msg.id)
    );

    const initialSigs = nonEmptyInitial.map(getSignature);
    const liveSigs = liveMessages.map(getSignature);

    // Drop the largest prefix of liveMessages that already matches the suffix of initialMessages
    const maxOverlap = Math.min(initialSigs.length, liveSigs.length);
    let overlap = 0;
    for (let k = maxOverlap; k > 0; k--) {
      let matches = true;
      for (let i = 0; i < k; i++) {
        if (initialSigs[initialSigs.length - k + i] !== liveSigs[i]) {
          matches = false;
          break;
        }
      }
      if (matches) {
        overlap = k;
        break;
      }
    }

    return [...nonEmptyInitial, ...liveMessages.slice(overlap)];
  }, [initialMessages, messages]);

  const handleSubmit = () => {
    if (!input.trim()) return;

    sendMessage(
      { text: input },
      {
        body: {
          model: selectedModel || data?.data?.model,
          chatId,
        },
      }
    );

    setInput("");
  };

  const handleRetry = () => {
    const model = selectedModel || data?.data?.model;
    if (messages.length > 0) {
      regenerate({
        body: {
          model,
          chatId,
        },
      });
    } else if (initialMessages.length > 0 && model) {
      sendMessage(
        { text: "" },
        {
          body: {
            model,
            chatId,
            skipUserMessage: true,
          },
        }
      );
    }
  };

  const handleStop = () => {
    stop();
  };

  if (isPending) {
    return (
      <div className="flex items-center justify-center h-full">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 relative size-full h-[calc(100vh-4rem)]">
      <div className="flex flex-col h-full">
        {/* Chat Conversation Area */}
        <Conversation className="h-full">
          <ConversationContent>
            {messagesToRender.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                Start a conversation...
              </div>
            ) : (
              messagesToRender.map((message) => (
                <Fragment key={message.id}>
                  {message.parts.map((part, i) => {
                    switch (part.type) {
                      case "text":
                        return (
                          <Message
                            from={message.role}
                            key={`${message.id}-${i}`}
                          >
                            <MessageContent>
                              <Response>{part.text}</Response>
                            </MessageContent>
                          </Message>
                        );

                      case "reasoning":
                        return (
                          <Reasoning
                            className="max-w-2xl px-4 py-4 border border-muted rounded-md bg-muted/50"
                            key={`${message.id}-${i}`}
                          >
                            <ReasoningTrigger />
                            <ReasoningContent className="mt-2 italic font-light text-muted-foreground">
                              {part.text}
                            </ReasoningContent>
                          </Reasoning>
                        );

                      default:
                        return null;
                    }
                  })}
                </Fragment>
              ))
            )}

            {status === "streaming" && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Spinner />
                <span className="text-sm">AI is thinking...</span>
              </div>
            )}

            {error && (
              <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error.message || "Failed to generate a response."}
              </div>
            )}
          </ConversationContent>

          <ConversationScrollButton />
        </Conversation>

        {/* Bottom Prompt Input */}
        <PromptInput onSubmit={handleSubmit} className="mt-4">
          <PromptInputBody>
            <PromptInputTextarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
            />
          </PromptInputBody>

          <PromptInputToolbar>
            <PromptInputTools className="flex items-center gap-2">
              {isModelLoading ? (
                <Spinner />
              ) : (
                <ModelSelector
                  models={models?.models}
                  selectedModelId={selectedModel || data?.data?.model || null}
                  onModelSelect={setSelectedModel}
                />
              )}

              {status === "streaming" && (
                <PromptInputButton onClick={handleStop}>
                  <StopCircle size={16} />
                  <span>Stop</span>
                </PromptInputButton>
              )}

              {messagesToRender.length > 0 && (
                <PromptInputButton onClick={handleRetry}>
                  <RotateCcw size={16} />
                  <span>Retry</span>
                </PromptInputButton>
              )}
            </PromptInputTools>

            <PromptInputSubmit status={status} />
          </PromptInputToolbar>
        </PromptInput>
      </div>
    </div>
  );
};

export default MessageWithForm;
