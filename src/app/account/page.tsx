"use client";

import React from "react";
import Link from "next/link";
import { Award, Briefcase, Package, Wrench } from "lucide-react";
import { getProductsBySlugs, SAMPLE_ORDERS } from "@/lib/catalog";
import { useWishlistStore } from "@/store/wishlist";
import { useTradeStore } from "@/store/trade";
import { formatINR } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/product/ProductCard";

export default function AccountPage() {
  const wishSlugs = useWishlistStore((s) => s.slugs);
  const wished = getProductsBySlugs(wishSlugs);
  const { isTradeMode, shopName, gstin, logout } = useTradeStore();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-deep">
            Your Account (Demo)
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
            {isTradeMode ? `${shopName}` : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {isTradeMode
              ? `Trade B2B Active · GSTIN: ${gstin}`
              : "Track orders, saved prescriptions, VIU Points, and repair tickets."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isTradeMode ? (
            <>
              <Link href="/trade/catalog">
                <Button variant="gold" size="sm">
                  <Briefcase className="h-4 w-4" /> Bulk Catalog
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={logout}>
                Exit Trade Mode
              </Button>
            </>
          ) : (
            <Link href="/trade">
              <Button variant="outline" size="sm">
                <Briefcase className="h-4 w-4" /> Switch to Trade Portal
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Points & Quick cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-5">
          <Award className="h-5 w-5 text-gold-deep" />
          <p className="mt-3 text-xs text-muted">VIU Points Balance</p>
          <p className="font-display text-2xl font-bold tabular-nums text-ink">
            450 pts
          </p>
          <p className="mt-1 text-[11px] text-muted">Worth ₹225 on your next frame</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <Package className="h-5 w-5 text-gold-deep" />
          <p className="mt-3 text-xs text-muted">Recent Orders</p>
          <p className="font-display text-2xl font-bold tabular-nums text-ink">
            {SAMPLE_ORDERS.length}
          </p>
          <p className="mt-1 text-[11px] text-muted">1 order currently in quality check</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <Wrench className="h-5 w-5 text-gold-deep" />
          <p className="mt-3 text-xs text-muted">Repair Tickets</p>
          <p className="font-display text-2xl font-bold tabular-nums text-ink">
            0 active
          </p>
          <Link href="/repair" className="mt-1 inline-block text-[11px] font-semibold text-accent-deep hover:underline">
            Start a repair-by-post →
          </Link>
        </div>
      </div>

      {/* Sample Orders */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-ink">
          Orders &amp; Tracking
        </h2>
        <div className="space-y-4">
          {SAMPLE_ORDERS.map((ord) => (
            <div key={ord.id} className="rounded-2xl border border-line bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <div>
                  <span className="font-display text-sm font-bold text-ink">
                    {ord.id}
                  </span>
                  <span className="mx-2 text-muted">·</span>
                  <span className="text-xs text-muted">{ord.date}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone={ord.status === "Delivered" ? "success" : "gold"}>
                    {ord.status}
                  </Badge>
                  <span className="text-sm font-bold tabular-nums">
                    {formatINR(ord.total)}
                  </span>
                </div>
              </div>
              <ul className="mt-3 space-y-1.5 text-sm text-ink-soft">
                {ord.items.map((item) => (
                  <li key={item.name} className="flex justify-between gap-3">
                    <span>
                      {item.name} ({item.color})
                      {item.lens ? ` — ${item.lens}` : ""} × {item.qty}
                    </span>
                    <span className="tabular-nums text-muted">
                      {formatINR(item.price)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] text-muted">
                Tracking ID: <strong className="text-ink">{ord.trackingId}</strong>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Wishlist */}
      <section id="wishlist" className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-ink">
          Saved Wishlist ({wished.length})
        </h2>
        {wished.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-8 text-sm text-muted">
            Tap the heart icon on any frame or spare part to save it here.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {wished.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
