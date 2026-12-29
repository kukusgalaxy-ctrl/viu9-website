"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { getProducts } from "@/lib/catalog";
import { formatINR } from "@/lib/format";
import { useTradeStore } from "@/store/trade";

export function SearchBar({ className }: { className?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const isTradeMode = useTradeStore((s) => s.isTradeMode);

  const results = query.trim().length >= 2 ? getProducts({ query }).slice(0, 6) : [];

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    router.push(`/eyeglasses?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div ref={boxRef} className={`relative w-full ${className ?? ""}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted" />
        <input
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search frames, shapes, nose pads, SKU..."
          aria-label="Search eyewear and parts"
          className="h-10 w-full rounded-full border border-line bg-white pl-10 pr-9 text-sm text-ink placeholder:text-muted/80 focus:border-ink focus:outline-none transition-colors"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-3 text-muted hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </form>

      {open && query.trim().length >= 2 ? (
        <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-line bg-white shadow-xl">
          {results.length === 0 ? (
            <div className="p-4 text-sm text-muted">
              No matches for &ldquo;{query}&rdquo;. Try &ldquo;round&rdquo;, &ldquo;aviator&rdquo;, or &ldquo;nose pads&rdquo;.
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {results.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.category === "parts" ? `/parts?q=${encodeURIComponent(item.name)}` : `/product/${item.slug}`}
                    onClick={() => {
                      setOpen(false);
                      setQuery("");
                    }}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-surface transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {item.name}
                      </p>
                      <p className="truncate text-xs text-muted capitalize">
                        {item.category.replace("-", " ")} · {item.material} · {item.sku}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                      {isTradeMode
                        ? formatINR(item.wholesale.price)
                        : formatINR(item.price)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
