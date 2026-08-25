import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "accent" | "outline";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-none",
        variant === "default" && "border-line bg-elevated text-muted",
        variant === "accent" && "border-accent/25 bg-accent/10 text-accent",
        variant === "outline" && "border-line bg-transparent text-muted",
        className
      )}
      {...props}
    />
  );
}

export { Badge };
