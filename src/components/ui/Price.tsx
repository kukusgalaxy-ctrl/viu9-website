import React from "react";
import { Star } from "lucide-react";
import { cn, discountPercent, formatINR } from "@/lib/format";

export function Price({
  amount,
  compareAt,
  wholesale,
  showTrade,
  className,
  size = "md",
}: {
  amount: number;
  compareAt?: number;
  wholesale?: { price: number; moq: number };
  showTrade?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  if (showTrade && wholesale) {
    return (
      <div className={cn("flex flex-wrap items-baseline gap-2", className)}>
        <span
          className={cn(
            "tabular-nums font-semibold text-ink",
            size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-base"
          )}
        >
          {formatINR(wholesale.price)}
        </span>
        <span className="text-[11px] font-medium text-gold-deep uppercase tracking-wide">
          Trade · MOQ {wholesale.moq}
        </span>
        <span className="text-xs text-muted line-through tabular-nums">
          MRP {formatINR(amount)}
        </span>
      </div>
    );
  }

  const pct = compareAt ? discountPercent(amount, compareAt) : 0;

  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span
        className={cn(
          "tabular-nums font-semibold text-ink",
          size === "lg" ? "text-3xl" : size === "sm" ? "text-sm" : "text-base"
        )}
      >
        {formatINR(amount)}
      </span>
      {compareAt && compareAt > amount ? (
        <>
          <span className="text-xs text-muted line-through tabular-nums">
            {formatINR(compareAt)}
          </span>
          {pct > 0 ? (
            <span className="text-[11px] font-semibold text-accent-deep">
              {pct}% off
            </span>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

export function RatingPill({
  rating,
  reviews,
  className,
}: {
  rating: number;
  reviews: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-white/92 backdrop-blur-sm border border-line px-2 py-0.5 text-[11px] font-medium text-ink tabular-nums",
        className
      )}
    >
      <Star className="h-3 w-3 fill-gold text-gold" />
      <span>{rating.toFixed(1)}</span>
      <span className="text-muted">({reviews})</span>
    </span>
  );
}
