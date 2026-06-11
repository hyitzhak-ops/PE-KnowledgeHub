import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  children: ReactNode;
  className?: string;
  dotClassName?: string;
}

export function Badge({ children, className, dotClassName }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        className
      )}
    >
      {dotClassName ? (
        <span
          className={cn("h-1.5 w-1.5 rounded-full", dotClassName)}
          aria-hidden
        />
      ) : null}
      {children}
    </span>
  );
}
