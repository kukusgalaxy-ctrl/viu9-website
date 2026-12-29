"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { MessageCircle, Search, Wrench } from "lucide-react";
import { getPartsProducts } from "@/lib/catalog";
import type { PartCategory } from "@/lib/types";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/format";

const GROUPS: { id: "all" | PartCategory; label: string }[] = [
  { id: "all", label: "All Parts" },
  { id: "nose-pads", label: "Nose Pads" },
  { id: "temples", label: "Temple Arms" },
  { id: "screws-hinges", label: "Screws & Hinges" },
  { id: "cases", label: "Hard Cases" },
  { id: "cleaning", label: "Cleaning & Anti-Fog" },
  { id: "straps-clips", label: "Grips & Straps" },
];

export default function PartsPage() {
  const allParts = getPartsProducts();
  const [group, setGroup] = useState<"all" | PartCategory>("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    return allParts.filter((p) => {
      if (group !== "all" && p.partCategory !== group) return false;
      if (q.trim()) {
        const lower = q.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(lower) ||
          p.tagline.toLowerCase().includes(lower) ||
          p.sku.toLowerCase().includes(lower)
        );
      }
      return true;
    });
  }, [allParts, group, q]);

  return (
    <div>
      <section className="border-b border-line bg-surface-warm/70">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Badge tone="accent">VIU 9 Signature Advantage</Badge>
          <h1 className="mt-3 font-display text-3xl font-semibold text-ink sm:text-4xl">
            Eyewear Spare Parts &amp; Care Store
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
            No major eyewear chain sells loose nose pads, screws, hinges, or
            replacement arms online. We stock the exact commercial-grade parts
            from our wholesale bins starting at ₹49.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 max-w-md min-w-[240px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search nose pad, screw, hinge, temple..."
                className="h-11 w-full rounded-full border border-line bg-white pl-10 pr-4 text-sm focus:border-ink focus:outline-none"
              />
            </div>

            <a
              href={buildWhatsAppUrl("Hello VIU 9! I'm sending a photo of my frame to check which spare part fits.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="primary" size="md" className="h-11">
                <MessageCircle className="h-4 w-4 text-gold" />
                Free Part-Fit Check on WhatsApp
              </Button>
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap gap-2">
          {GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroup(g.id)}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer",
                group === g.id
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-ink-soft hover:border-ink"
              )}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((part) => (
            <ProductCard key={part.id} product={part} />
          ))}
        </div>

        <div className="rounded-3xl bg-ink p-7 text-white sm:p-9 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">
              Not sure how to install it?
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold">
              Use our Repair-by-Post workshop
            </h2>
            <p className="mt-1 text-sm text-white/75">
              Mail your frame to us — we fit new hinges, nose pads, temples, and
              ultrasonically clean it before shipping it back.
            </p>
          </div>
          <Link href="/repair">
            <Button variant="accent" size="lg">
              <Wrench className="h-4 w-4" />
              Book Repair
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
