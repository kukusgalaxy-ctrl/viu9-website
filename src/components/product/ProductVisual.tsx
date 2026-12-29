"use client";

import React from "react";
import Image from "next/image";
import type { Product } from "@/lib/types";
import { cn, assetPath } from "@/lib/format";

/**
 * Renders the studio photo for eyewear frames (seamlessly blended onto #F8F7F3)
 * and crisp bespoke vector illustrations for spare parts & care accessories.
 */
export function ProductVisual({
  product,
  colorHex,
  className,
  priority = false,
  sizes = "(max-width: 768px) 50vw, 25vw",
}: {
  product: Product;
  colorHex?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  if (product.category === "parts") {
    return (
      <div
        className={cn(
          "relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-surface-warm/70 p-6",
          className
        )}
      >
        <PartIllustration
          partCategory={product.partCategory}
          accent={colorHex ?? product.colors[0]?.hex ?? "#BFA076"}
        />
      </div>
    );
  }

  const src = assetPath(product.imageUrl ?? "/images/frame-round-gold.jpg");
  return (
    <div
      className={cn(
        "relative aspect-[4/3] w-full overflow-hidden bg-surface",
        className
      )}
    >
      <Image
        src={src}
        alt={`${product.name} — ${product.tagline}`}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
      />
    </div>
  );
}

function PartIllustration({
  partCategory,
  accent,
}: {
  partCategory?: Product["partCategory"];
  accent: string;
}) {
  const stroke = "#18212E";
  switch (partCategory) {
    case "nose-pads":
      return (
        <svg viewBox="0 0 180 120" className="h-full w-full max-w-[160px]" fill="none">
          <ellipse cx="62" cy="60" rx="22" ry="34" fill="#FFFFFF" stroke={stroke} strokeWidth="2.2" />
          <ellipse cx="62" cy="60" rx="10" ry="18" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="1.5" />
          <ellipse cx="118" cy="60" rx="22" ry="34" fill="#FFFFFF" stroke={stroke} strokeWidth="2.2" />
          <ellipse cx="118" cy="60" rx="10" ry="18" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="1.5" />
          <circle cx="62" cy="60" r="3" fill={stroke} />
          <circle cx="118" cy="60" r="3" fill={stroke} />
        </svg>
      );
    case "screws-hinges":
      return (
        <svg viewBox="0 0 180 120" className="h-full w-full max-w-[170px]" fill="none">
          <rect x="28" y="42" width="42" height="36" rx="4" fill={accent} fillOpacity="0.3" stroke={stroke} strokeWidth="2" />
          <circle cx="49" cy="60" r="6" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <line x1="88" y1="30" x2="88" y2="90" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="80" y1="34" x2="96" y2="34" stroke={accent} strokeWidth="4" strokeLinecap="round" />
          <line x1="114" y1="42" x2="114" y2="86" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="108" y1="42" x2="120" y2="42" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <path d="M138 30 L152 86" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <circle cx="136" cy="28" r="6" fill="#D88D72" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case "temples":
      return (
        <svg viewBox="0 0 180 120" className="h-full w-full max-w-[170px]" fill="none">
          <path d="M22 46 H134 C148 46 154 54 156 74" stroke={accent} strokeWidth="5" strokeLinecap="round" />
          <path d="M22 68 H128 C142 68 148 76 150 96" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
          <rect x="18" y="40" width="12" height="12" rx="2" fill={stroke} />
          <rect x="18" y="62" width="12" height="12" rx="2" fill={accent} />
        </svg>
      );
    case "cases":
      return (
        <svg viewBox="0 0 180 120" className="h-full w-full max-w-[170px]" fill="none">
          <rect x="20" y="34" width="140" height="56" rx="18" fill={accent} fillOpacity="0.35" stroke={stroke} strokeWidth="2.5" />
          <line x1="22" y1="62" x2="158" y2="62" stroke={stroke} strokeWidth="2" />
          <rect x="76" y="55" width="28" height="14" rx="7" fill={stroke} />
        </svg>
      );
    case "cleaning":
      return (
        <svg viewBox="0 0 180 120" className="h-full w-full max-w-[165px]" fill="none">
          <rect x="44" y="36" width="36" height="62" rx="8" fill="#FFFFFF" stroke={stroke} strokeWidth="2.2" />
          <rect x="52" y="22" width="20" height="14" rx="3" fill={stroke} />
          <rect x="48" y="54" width="28" height="22" rx="3" fill={accent} fillOpacity="0.35" />
          <path d="M98 44 H150 L142 94 H90 Z" fill="#EAE5DA" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <line x1="108" y1="60" x2="136" y2="60" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 180 120" className="h-full w-full max-w-[165px]" fill="none">
          <path d="M26 76 C26 28 154 28 154 76" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <circle cx="90" cy="39" r="7" fill={accent} stroke={stroke} strokeWidth="2" />
          <circle cx="26" cy="78" r="6" fill={accent} stroke={stroke} strokeWidth="2" />
          <circle cx="154" cy="78" r="6" fill={accent} stroke={stroke} strokeWidth="2" />
        </svg>
      );
  }
}

/**
 * Clean vector frame overlay used on the Face-Shape Finder live camera preview.
 */
export function FrameOverlaySvg({
  shape,
  color = "#18212E",
  className,
}: {
  shape: Product["shape"];
  color?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 320 110" className={className} fill="none">
      {shape === "round" && (
        <>
          <circle cx="92" cy="56" r="40" stroke={color} strokeWidth="5" fill="#FFFFFF" fillOpacity="0.08" />
          <circle cx="228" cy="56" r="40" stroke={color} strokeWidth="5" fill="#FFFFFF" fillOpacity="0.08" />
          <path d="M132 52 Q160 40 188 52" stroke={color} strokeWidth="5" strokeLinecap="round" />
          <path d="M52 50 L20 44" stroke={color} strokeWidth="5" strokeLinecap="round" />
          <path d="M268 50 L300 44" stroke={color} strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {shape === "rectangle" && (
        <>
          <rect x="44" y="28" width="96" height="58" rx="10" stroke={color} strokeWidth="6" fill="#FFFFFF" fillOpacity="0.08" />
          <rect x="180" y="28" width="96" height="58" rx="10" stroke={color} strokeWidth="6" fill="#FFFFFF" fillOpacity="0.08" />
          <path d="M140 48 Q160 39 180 48" stroke={color} strokeWidth="6" strokeLinecap="round" />
          <path d="M44 42 L18 38" stroke={color} strokeWidth="6" strokeLinecap="round" />
          <path d="M276 42 L302 38" stroke={color} strokeWidth="6" strokeLinecap="round" />
        </>
      )}
      {shape === "cat-eye" && (
        <>
          <path d="M36 32 Q88 22 138 42 Q138 84 92 84 Q48 84 36 32 Z" stroke={color} strokeWidth="5" fill="#FFFFFF" fillOpacity="0.08" />
          <path d="M284 32 Q232 22 182 42 Q182 84 228 84 Q272 84 284 32 Z" stroke={color} strokeWidth="5" fill="#FFFFFF" fillOpacity="0.08" />
          <path d="M138 46 Q160 36 182 46" stroke={color} strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {(shape === "aviator" || shape === "wayfarer" || shape === "geometric") && (
        <>
          <path d="M44 30 L138 30 L130 78 L92 90 L52 78 Z" stroke={color} strokeWidth="5" strokeLinejoin="round" fill="#FFFFFF" fillOpacity="0.08" />
          <path d="M182 30 L276 30 L268 78 L228 90 L190 78 Z" stroke={color} strokeWidth="5" strokeLinejoin="round" fill="#FFFFFF" fillOpacity="0.08" />
          <path d="M138 34 L182 34" stroke={color} strokeWidth="4" strokeLinecap="round" />
          <path d="M138 48 Q160 38 182 48" stroke={color} strokeWidth="5" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
