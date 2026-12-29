import React from "react";
import { cn } from "@/lib/format";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "accent" | "gold" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
      "bg-ink text-white hover:bg-ink-soft active:bg-ink border border-ink",
    accent:
      "bg-accent text-ink hover:bg-accent-deep hover:text-white border border-accent hover:border-accent-deep font-semibold",
    gold:
      "bg-gold text-ink hover:bg-gold-deep hover:text-white border border-gold font-semibold",
    outline:
      "bg-transparent text-ink border border-ink/25 hover:border-ink hover:bg-ink/5",
    ghost:
      "bg-transparent text-ink hover:bg-ink/5 border border-transparent",
  };

  const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
    sm: "h-9 px-3.5 text-xs rounded-full gap-1.5",
    md: "h-11 px-5 text-sm rounded-full gap-2",
    lg: "h-12 px-7 text-sm md:text-base rounded-full gap-2.5",
  };

  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}
