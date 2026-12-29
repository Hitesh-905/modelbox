import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { db } from "@/lib/db";
import { MessageRole, MessageType } from "@/generated/client";
import { CHAT_SYSTEM_PROMPT } from "@/lib/prompt";

// Initialize OpenRouter provider
const provider = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

interface StoredMessage {
  id: string;
  content: string;
  messageRole: MessageRole;
  createdAt: Date;
}

interface MessagePart {
  type: string;
  text?: string;
  [key: string]: unknown;
}

interface IncomingMessage {
  id?: string;
  role: "user" | "assistant" | "system";
  parts?: MessagePart[];
  content?: string;
  [key: string]: unknown;
}

// Helper: Convert DB message to AI SDK UI message format
function convertStoredMessageToUI(msg: StoredMessage): UIMessage | null {
  try {
    const parts = JSON.parse(msg.content) as MessagePart[];
    const validParts = parts.filter((part) => part.type === "text");

    if (validParts.length === 0) return null;

    return {
      id: msg.id,
      role: msg.messageRole.toLowerCase() as UIMessage["role"],
      parts: validParts as UIMessage["parts"],
    };
  } catch {
    return {
      id: msg.id,
      role: msg.messageRole.toLowerCase() as UIMessage["role"],
      parts: [{ type: "text", text: msg.content }],
    };
  }
}

// Helper: Serialize message parts into a JSON string for DB storage
function extractPartsAsJSON(message: IncomingMessage | UIMessage): string {
  if (message.parts && Array.isArray(message.parts)) {
    return JSON.stringify(message.parts);
  }

  const content = "content" in message && typeof message.content === "string"
    ? message.content
    : "";
  return JSON.stringify([{ type: "text", text: content }]);
}

export async function POST(req: Request) {
  try {
    const {
      chatId,
      messages: newMessages,
      model,
      skipUserMessage,
    } = (await req.json()) as {
      chatId?: string;
      messages: IncomingMessage | IncomingMessage[];
      model: string;
      skipUserMessage?: boolean;
    };

    // 1. Fetch previous messages for context
    const previousMessages = chatId
      ? await db.message.findMany({
          where: { chatId },
          orderBy: { createdAt: "asc" },
        })
      : [];

    // 2. Convert stored DB messages to UI format
    const uiMessages = previousMessages
      .map(convertStoredMessageToUI)
      .filter((msg): msg is UIMessage => msg !== null);

    // 3. Normalize incoming messages, drop empty turns, and merge with history
    const normalizedNewMessages = (
      Array.isArray(newMessages) ? newMessages : [newMessages]
    ).filter((msg) => {
      if (!msg) return false;
      if (Array.isArray(msg.parts)) {
        return msg.parts.some(
          (p) =>
            p.type === "text" &&
            typeof p.text === "string" &&
            p.text.trim().length > 0
        );
      }
      return typeof msg.content === "string" && msg.content.trim().length > 0;
    });

    const allUIMessages = [
      ...uiMessages,
      ...(normalizedNewMessages as UIMessage[]),
    ];

    // 4. Convert UI messages to model-compatible format (with safe fallback)
    let modelMessages;
    try {
      modelMessages = await convertToModelMessages(allUIMessages);
    } catch {
      modelMessages = allUIMessages
        .map((msg) => ({
          role: msg.role as "user" | "assistant" | "system",
          content: (msg.parts || [])
            .filter((p) => p.type === "text" && "text" in p)
            .map((p) => (p as { type: "text"; text: string }).text)
            .join("\n"),
        }))
        .filter((m) => m.content);
    }

    // 5. Stream the AI response
    const result = streamText({
      model: provider.chat(model),
      messages: modelMessages,
      system: CHAT_SYSTEM_PROMPT,
    });

    // 6. Return UI message stream and persist messages on completion
    return result.toUIMessageStreamResponse({
      sendReasoning: true,
      originalMessages: allUIMessages,
      onError: (error) => {
        console.error("Stream error:", error);
        return error instanceof Error ? error.message : String(error);
      },
      onFinish: async ({ responseMessage }) => {
        try {
          if (!chatId) return;

          const messagesToSave: {
            chatId: string;
            content: string;
            messageRole: MessageRole;
            model: string;
            messageType: MessageType;
          }[] = [];

          // Save the latest user message unless skipped (e.g., auto-trigger)
          if (!skipUserMessage) {
            const latestUserMessage =
              normalizedNewMessages[normalizedNewMessages.length - 1];

            if (latestUserMessage?.role === "user") {
              const userPartsJSON = extractPartsAsJSON(latestUserMessage);
              messagesToSave.push({
                chatId,
                content: userPartsJSON,
                messageRole: MessageRole.USER,
                model,
                messageType: MessageType.NORMAL,
              });
            }
          }

          // Save the assistant's streamed response
          if (responseMessage?.parts && responseMessage.parts.length > 0) {
            const assistantPartsJSON = extractPartsAsJSON(responseMessage);
            messagesToSave.push({
              chatId,
              content: assistantPartsJSON,
              messageRole: MessageRole.ASSISTANT,
              model,
              messageType: MessageType.NORMAL,
            });
          }

          if (messagesToSave.length > 0) {
            await db.message.createMany({
              data: messagesToSave,
            });
          }
        } catch (error) {
          console.error("Failed to save messages:", error);
        }
      },
    });
  } catch (error) {
    console.error("API Route Error:", error);
    const err = error instanceof Error ? error : new Error(String(error));
    return new Response(
      JSON.stringify({
        error: err.message || "Internal server error",
        details: err.toString(),
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
