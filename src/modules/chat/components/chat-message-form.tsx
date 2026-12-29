"use client";

import { useState, useEffect, type FormEvent } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { useAIModels } from "@/modules/ai-agent/hook/ai-agent";
import { useCreateChat } from "../hooks/chat";
import { ModelSelector } from "./model-selector";

interface ChatMessageFormProps {
  initialMessage?: string;
  onMessageChange?: () => void;
}

const ChatMessageForm = ({
  initialMessage,
  onMessageChange,
}: ChatMessageFormProps) => {
  const { data: models, isPending } = useAIModels();
  const { mutateAsync, isPending: isChatPending } = useCreateChat();
  const [selectedModel, setSelectedModel] = useState<string | null>(
    models?.models?.[0]?.id || null
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (initialMessage) {
      setMessage(initialMessage);
      onMessageChange?.();
    }
  }, [initialMessage, onMessageChange]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await mutateAsync({
        content: message,
        model: selectedModel || models?.models?.[0]?.id || "",
      });
      toast.success("Message sent successfully");
    } catch (error) {
      console.error("Failed to send message:", error);
      toast.error("Failed to send message");
    } finally {
      setMessage("");
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-6">
      <form onSubmit={handleSubmit}>
        <div className="relative rounded-2xl border border-border shadow-sm transition-all">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message here..."
            className="min-h-[60px] max-h-[200px] resize-none border-0 bg-transparent px-4 py-3 text-base focus-visible:ring-0 focus-visible:ring-offset-0"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />

          {/* Bottom Toolbar */}
          <div className="flex items-center justify-between gap-2 px-3 py-2 border-t">
            <div className="flex items-center gap-1">
              {isPending ? (
                <Spinner />
              ) : (
                <ModelSelector
                  models={models?.models}
                  selectedModelId={selectedModel}
                  onModelSelect={setSelectedModel}
                />
              )}
            </div>

            <Button
              type="submit"
              size="sm"
              disabled={isChatPending}
              className="h-8 w-8 p-0 rounded-full"
            >
              {isChatPending ? <Spinner /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ChatMessageForm;
