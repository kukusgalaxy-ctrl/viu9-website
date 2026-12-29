"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, Truck } from "lucide-react";
import type {
  Category,
  FaceShape,
  FrameShape,
  Gender,
  Material,
  Product,
  ProductFilter,
} from "@/lib/types";
import { getProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { cn } from "@/lib/format";

const SHAPES: FrameShape[] = [
  "round",
  "rectangle",
  "cat-eye",
  "aviator",
  "wayfarer",
  "geometric",
];
const FACES: FaceShape[] = ["round", "oval", "square", "heart", "oblong"];
const MATERIALS: Material[] = ["acetate", "titanium", "metal", "tr90"];
const GENDERS: Gender[] = ["unisex", "men", "women", "kids"];
const SIZES: ("S" | "M" | "L")[] = ["S", "M", "L"];

export function FilterCatalogClient({ category }: { category: Category }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const shapeParam = searchParams.get("shape") as FrameShape | null;
  const faceParam = searchParams.get("face") as FaceShape | null;
  const materialParam = searchParams.get("material") as Material | null;
  const genderParam = searchParams.get("gender") as Gender | null;
  const sizeParam = searchParams.get("size") as "S" | "M" | "L" | null;
  const shipsParam = searchParams.get("ships") === "1";
  const maxPriceParam = searchParams.get("maxPrice")
    ? Number(searchParams.get("maxPrice"))
    : undefined;
  const sortParam = (searchParams.get("sort") as ProductFilter["sort"]) ?? "featured";
  const qParam = searchParams.get("q") ?? "";

  const products: Product[] = useMemo(() => {
    return getProducts({
      category: qParam ? undefined : category,
      shape: shapeParam ? [shapeParam] : undefined,
      face: faceParam ? [faceParam] : undefined,
      material: materialParam ? [materialParam] : undefined,
      gender: genderParam ? [genderParam] : undefined,
      size: sizeParam ? [sizeParam] : undefined,
      shipsToday: shipsParam || undefined,
      maxPrice: maxPriceParam,
      query: qParam || undefined,
      sort: sortParam,
    });
  }, [
    category,
    shapeParam,
    faceParam,
    materialParam,
    genderParam,
    sizeParam,
    shipsParam,
    maxPriceParam,
    sortParam,
    qParam,
  ]);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams.toString());
    if (!value) next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    router.replace(qs ? `?${qs}` : `/${category}`, { scroll: false });
  };

  const clearAll = () => router.replace(`/${category}`, { scroll: false });

  const activeCount = [
    shapeParam,
    faceParam,
    materialParam,
    genderParam,
    sizeParam,
    shipsParam ? "1" : null,
    maxPriceParam,
    qParam,
  ].filter(Boolean).length;

  const filterContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-ink">
          Filters {activeCount > 0 ? `(${activeCount})` : ""}
        </h2>
        {activeCount > 0 ? (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-medium text-accent-deep hover:underline cursor-pointer"
          >
            Clear all
          </button>
        ) : null}
      </div>

      {/* Ships today toggle */}
      <label className="flex items-center justify-between rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm cursor-pointer">
        <span className="inline-flex items-center gap-2 font-medium text-ink">
          <Truck className="h-4 w-4 text-gold-deep" />
          Ships today
        </span>
        <input
          type="checkbox"
          checked={shipsParam}
          onChange={(e) => setParam("ships", e.target.checked ? "1" : null)}
          className="h-4 w-4 accent-ink"
        />
      </label>

      {/* Frame Shape */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
          Frame Shape
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SHAPES.map((sh) => (
            <button
              key={sh}
              type="button"
              onClick={() => setParam("shape", shapeParam === sh ? null : sh)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors cursor-pointer",
                shapeParam === sh
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-ink-soft hover:border-ink"
              )}
            >
              {sh}
            </button>
          ))}
        </div>
      </div>

      {/* Face Shape USP */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
          Suits Face Shape
        </p>
        <div className="flex flex-wrap gap-1.5">
          {FACES.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setParam("face", faceParam === f ? null : f)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors cursor-pointer",
                faceParam === f
                  ? "border-gold bg-gold text-ink"
                  : "border-line bg-white text-ink-soft hover:border-ink"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Material */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
          Material
        </p>
        <div className="flex flex-wrap gap-1.5">
          {MATERIALS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setParam("material", materialParam === m ? null : m)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors cursor-pointer",
                materialParam === m
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-ink-soft hover:border-ink"
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Size & Gender */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
            Size
          </p>
          <div className="flex gap-1.5">
            {SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setParam("size", sizeParam === sz ? null : sz)}
                className={cn(
                  "h-9 w-9 rounded-full border text-xs font-semibold transition-colors cursor-pointer",
                  sizeParam === sz
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-white text-ink"
                )}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
            For
          </p>
          <div className="flex flex-wrap gap-1.5">
            {GENDERS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setParam("gender", genderParam === g ? null : g)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs capitalize transition-colors cursor-pointer",
                  genderParam === g
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-white text-ink"
                )}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Price cap */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
          Price Ceiling
        </p>
        <div className="flex flex-wrap gap-1.5">
          {[799, 999, 1299].map((cap) => (
            <button
              key={cap}
              type="button"
              onClick={() =>
                setParam("maxPrice", maxPriceParam === cap ? null : String(cap))
              }
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium tabular-nums transition-colors cursor-pointer",
                maxPriceParam === cap
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-ink-soft"
              )}
            >
              Under ₹{cap}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-ink lg:hidden cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters {activeCount > 0 ? `(${activeCount})` : ""}
          </button>
          <p className="text-sm text-muted tabular-nums">
            <strong className="text-ink">{products.length}</strong>{" "}
            {products.length === 1 ? "frame" : "frames"} found
            {qParam ? ` for “${qParam}”` : ""}
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs text-muted">
          <span>Sort</span>
          <select
            value={sortParam}
            onChange={(e) => setParam("sort", e.target.value)}
            aria-label="Sort products"
            className="h-9 rounded-full border border-line bg-white px-3 text-xs font-medium text-ink focus:border-ink focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest Drops</option>
          </select>
        </label>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block">{filterContent}</aside>

        {/* Product Grid */}
        {products.length === 0 ? (
          <div className="rounded-3xl border border-line bg-white p-12 text-center">
            <p className="font-display text-lg font-semibold text-ink">
              No frames match those filters
            </p>
            <p className="mt-1 text-sm text-muted">
              Try widening your face shape, material, or price selection.
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-4 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3">
            {products.map((p, idx) => (
              <ProductCard key={p.id} product={p} priority={idx < 3} />
            ))}
          </div>
        )}
      </div>

      {/* Mobile Filter Sheet */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-ink/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-x-0 bottom-0 max-h-[82vh] overflow-y-auto rounded-t-3xl bg-surface p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-base font-semibold">
                Filter Eyewear
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close filters"
                className="rounded-full p-1.5 hover:bg-surface-warm cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterContent}
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="mt-6 w-full rounded-full bg-ink py-3 text-sm font-semibold text-white cursor-pointer"
            >
              Show {products.length} results
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
