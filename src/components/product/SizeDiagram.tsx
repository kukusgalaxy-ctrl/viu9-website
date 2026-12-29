import React from "react";
import type { Product } from "@/lib/types";

export function SizeDiagram({ product }: { product: Product }) {
  const { lens, bridge, temple, label } = product.size;
  const totalWidth = lens * 2 + bridge + 14;
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-deep">
            Exact Dimensions
          </p>
          <h3 className="mt-1 font-display text-lg font-semibold text-ink">
            Size {label} · {lens}–{bridge}–{temple} mm
          </h3>
        </div>
        <span className="rounded-full bg-surface-warm px-3 py-1 text-xs font-medium text-ink-soft">
          Weight: {product.weightGrams}g
        </span>
      </div>

      {/* Crisp dimension schematic */}
      <div className="mt-5 flex items-center justify-center rounded-xl bg-surface p-6">
        <svg viewBox="0 0 360 120" className="w-full max-w-md" fill="none">
          {/* Frame front */}
          <rect x="42" y="28" width="110" height="62" rx="14" stroke="#18212E" strokeWidth="3" fill="#FFFFFF" />
          <rect x="208" y="28" width="110" height="62" rx="14" stroke="#18212E" strokeWidth="3" fill="#FFFFFF" />
          <path d="M152 46 Q180 34 208 46" stroke="#18212E" strokeWidth="3" strokeLinecap="round" />
          {/* Lens width line */}
          <line x1="48" y1="60" x2="146" y2="60" stroke="#BFA076" strokeWidth="2" strokeDasharray="4 3" />
          <text x="97" y="55" textAnchor="middle" fill="#18212E" fontSize="11" fontWeight="600">
            {lens} mm
          </text>
          <text x="97" y="74" textAnchor="middle" fill="#5B6472" fontSize="9">
            Lens Width
          </text>
          {/* Bridge line */}
          <line x1="154" y1="56" x2="206" y2="56" stroke="#D88D72" strokeWidth="2" />
          <text x="180" y="74" textAnchor="middle" fill="#18212E" fontSize="11" fontWeight="600">
            {bridge} mm
          </text>
          <text x="180" y="86" textAnchor="middle" fill="#5B6472" fontSize="9">
            Bridge
          </text>
          {/* Total width */}
          <line x1="42" y1="106" x2="318" y2="106" stroke="#18212E" strokeWidth="1.5" />
          <line x1="42" y1="100" x2="42" y2="112" stroke="#18212E" strokeWidth="1.5" />
          <line x1="318" y1="100" x2="318" y2="112" stroke="#18212E" strokeWidth="1.5" />
          <text x="180" y="118" textAnchor="middle" fill="#5B6472" fontSize="10" fontWeight="500">
            Frame Width ≈ {totalWidth} mm · Temple Arm {temple} mm
          </text>
        </svg>
      </div>
    </div>
  );
}
