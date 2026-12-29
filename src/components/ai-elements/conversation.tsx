"use client";

import * as React from "react";
import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const ConversationContext = React.createContext<{
  scrollRef: React.RefObject<HTMLDivElement | null>;
}>({
  scrollRef: { current: null },
});

export function Conversation({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  return (
    <ConversationContext.Provider value={{ scrollRef }}>
      <div
        ref={scrollRef}
        className={cn("relative flex-1 overflow-y-auto", className)}
        {...props}
      >
        {children}
      </div>
    </ConversationContext.Provider>
  );
}

export function ConversationContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex flex-col gap-4 p-4", className)} {...props}>
      {children}
    </div>
  );
}

export function ConversationScrollButton({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { scrollRef } = React.useContext(ConversationContext);

  const handleScrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={handleScrollToBottom}
      className={cn(
        "fixed bottom-28 right-8 h-8 w-8 rounded-full shadow-md",
        className
      )}
      {...props}
    >
      <ArrowDown className="h-4 w-4" />
    </Button>
  );
}
