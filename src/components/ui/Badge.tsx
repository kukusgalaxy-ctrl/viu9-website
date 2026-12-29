import React from "react";
import { cn } from "@/lib/format";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "ink" | "gold" | "dark-gold" | "accent" | "neutral" | "success";
}

export function Badge({
  tone = "neutral",
  className,
  ...props
}: BadgeProps) {
  const tones: Record<NonNullable<BadgeProps["tone"]>, string> = {
    ink: "bg-ink text-white",
    gold: "bg-gold/25 text-ink border border-gold/50",
    "dark-gold": "bg-gold/20 text-gold border border-gold/45",
    accent: "bg-accent/25 text-ink border border-accent/45",
    neutral: "bg-surface-warm text-ink-soft border border-line",
    success: "bg-success/12 text-success border border-success/25",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}
