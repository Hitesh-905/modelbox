"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function Response({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("prose prose-sm dark:prose-invert max-w-none", className)} {...props}>
      {children}
    </div>
  );
}
