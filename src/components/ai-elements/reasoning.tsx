"use client";

import * as React from "react";
import { Brain, ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const ReasoningContext = React.createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
}>({
  open: false,
  setOpen: () => {},
});

export function Reasoning({
  className,
  children,
  defaultOpen = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { defaultOpen?: boolean }) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <ReasoningContext.Provider value={{ open, setOpen }}>
      <div className={cn("w-full", className)} {...props}>
        {children}
      </div>
    </ReasoningContext.Provider>
  );
}

export function ReasoningTrigger({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { open, setOpen } = React.useContext(ReasoningContext);

  return (
    <button
      type="button"
      onClick={() => setOpen(!open)}
      className={cn(
        "flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors",
        className
      )}
      {...props}
    >
      <Brain className="h-3.5 w-3.5" />
      <span>{children || "Reasoning"}</span>
      {open ? (
        <ChevronDown className="h-3.5 w-3.5" />
      ) : (
        <ChevronRight className="h-3.5 w-3.5" />
      )}
    </button>
  );
}

export function ReasoningContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { open } = React.useContext(ReasoningContext);

  if (!open) return null;

  return (
    <div className={cn("text-xs whitespace-pre-wrap", className)} {...props}>
      {children}
    </div>
  );
}
