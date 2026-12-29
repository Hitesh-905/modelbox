"use client";

import * as React from "react";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";

interface PromptInputProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit"> {
  onSubmit: () => void;
}

export function PromptInput({
  onSubmit,
  className,
  children,
  ...props
}: PromptInputProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "relative rounded-2xl border border-border bg-background shadow-sm",
        className
      )}
      {...props}
    >
      {children}
    </form>
  );
}

export function PromptInputBody({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-3 pt-3", className)} {...props}>
      {children}
    </div>
  );
}

export function PromptInputTextarea({
  className,
  onKeyDown,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Textarea
      className={cn(
        "min-h-[60px] max-h-[200px] resize-none border-0 bg-transparent px-1 py-1 text-base focus-visible:ring-0 focus-visible:ring-offset-0",
        className
      )}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          e.currentTarget.form?.requestSubmit();
        }
        onKeyDown?.(e);
      }}
      {...props}
    />
  );
}

export function PromptInputToolbar({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 border-t px-3 py-2",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function PromptInputTools({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-center gap-1", className)} {...props}>
      {children}
    </div>
  );
}

export function PromptInputButton({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={cn("h-8 gap-1.5 px-2 text-xs", className)}
      {...props}
    >
      {children}
    </Button>
  );
}

export function PromptInputSubmit({
  status,
  className,
  ...props
}: React.ComponentProps<typeof Button> & { status?: string }) {
  const isStreaming = status === "streaming" || status === "submitted";

  return (
    <Button
      type="submit"
      size="sm"
      disabled={isStreaming}
      className={cn("h-8 w-8 rounded-full p-0", className)}
      {...props}
    >
      {isStreaming ? <Spinner /> : <Send className="h-4 w-4" />}
    </Button>
  );
}
