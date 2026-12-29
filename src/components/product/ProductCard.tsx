"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Truck } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductVisual } from "./ProductVisual";
import { Badge } from "@/components/ui/Badge";
import { Price, RatingPill } from "@/components/ui/Price";
import { useWishlistStore } from "@/store/wishlist";
import { useTradeStore } from "@/store/trade";
import { useCartStore } from "@/store/cart";
import { cn } from "@/lib/format";

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const [selectedColor, setSelectedColor] = useState(0);
  const { slugs, toggle } = useWishlistStore();
  const isTradeMode = useTradeStore((s) => s.isTradeMode);
  const addLine = useCartStore((s) => s.addLine);
  const [added, setAdded] = useState(false);

  const isWished = slugs.includes(product.slug);
  const activeColor = product.colors[selectedColor] ?? product.colors[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addLine({
      productSlug: product.slug,
      color: activeColor.name,
      qty: isTradeMode ? product.wholesale.moq : 1,
      unitPrice: isTradeMode ? product.wholesale.price : product.price,
      isWholesale: isTradeMode,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all duration-200 hover:border-ink/30 hover:shadow-lg">
      {/* Image area */}
      <Link href={`/product/${product.slug}`} className="relative block">
        <ProductVisual
          product={product}
          colorHex={activeColor?.hex}
          priority={priority}
        />

        {/* Top badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.dropId === "drop-09" ? (
            <Badge tone="accent">Drop 09</Badge>
          ) : null}
          {product.shipsToday && product.category !== "parts" ? (
            <Badge tone="neutral" className="bg-white/90 backdrop-blur-xs">
              <Truck className="h-2.5 w-2.5" />
              Ships today
            </Badge>
          ) : null}
        </div>

        {/* Rating pill */}
        <div className="pointer-events-none absolute bottom-3 left-3">
          <RatingPill rating={product.rating} reviews={product.reviews} />
        </div>
      </Link>

      {/* Wishlist toggle */}
      <button
        type="button"
        onClick={() => toggle(product.slug)}
        aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/92 border border-line text-ink hover:border-ink transition-colors cursor-pointer"
      >
        <Heart
          className={cn(
            "h-4 w-4 transition-colors",
            isWished ? "fill-accent text-accent-deep" : "text-ink/70"
          )}
        />
      </button>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/product/${product.slug}`} className="min-w-0">
            <h3 className="truncate font-display text-sm font-semibold text-ink sm:text-[15px]">
              {product.name}
            </h3>
            <p className="mt-0.5 line-clamp-1 text-xs text-muted">
              {product.tagline}
            </p>
          </Link>
          {product.category !== "parts" ? (
            <span className="shrink-0 rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-ink-soft">
              {product.size.label}
            </span>
          ) : null}
        </div>

        {/* Swatches + Quick add */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {product.colors.map((c, idx) => (
              <button
                key={c.name}
                type="button"
                title={c.name}
                aria-label={`Select colour ${c.name}`}
                onClick={() => setSelectedColor(idx)}
                className={cn(
                  "h-4 w-4 rounded-full border transition-transform cursor-pointer",
                  idx === selectedColor
                    ? "scale-110 border-ink ring-2 ring-gold/60 ring-offset-1"
                    : "border-ink/20 hover:scale-105"
                )}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          {product.category === "parts" ? (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[11px] font-medium text-white hover:bg-ink-soft transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-3 w-3" />
              {added ? "Added" : "Add"}
            </button>
          ) : null}
        </div>

        {/* Price */}
        <div className="mt-auto pt-3 border-t border-line/70 flex items-center justify-between gap-2">
          <Price
            amount={product.price}
            compareAt={product.compareAt}
            wholesale={product.wholesale}
            showTrade={isTradeMode}
          />
        </div>
      </div>
    </article>
  );
}
