"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Briefcase, Check, Package, ShieldCheck, Truck } from "lucide-react";
import { useTradeStore } from "@/store/trade";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function TradeLandingPage() {
  const router = useRouter();
  const { isTradeMode, shopName, login, logout } = useTradeStore();
  const [form, setForm] = useState({
    shopName: shopName || "",
    gstin: "",
    city: "",
  });

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    login({
      shopName: form.shopName.trim() || "Partner Optical Studio",
      gstin: form.gstin.trim().toUpperCase() || "29ABCDE1234F1Z5",
      city: form.city.trim() || "Bengaluru",
    });
    router.push("/trade/catalog");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-5">
          <Badge tone="gold">VIU 9 Trade · B2B Wholesale Portal</Badge>
          <h1 className="font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
            Lenskart competes with optical shops.{" "}
            <span className="text-gold-deep">VIU 9 supplies them.</span>
          </h1>
          <p className="max-w-xl text-base text-muted">
            Built directly on our wholesale distribution network for India&apos;s
            independent optical stores. Unlock trade pricing, low MOQ packs,
            loose spare-part bins, and fast dispatch — without middlemen.
          </p>

          <div className="grid gap-4 pt-2 sm:grid-cols-3">
            {[
              { icon: Package, title: "Frames from ₹205", desc: "Acetate, TR90, Titanium" },
              { icon: Truck, title: "Low MOQ Packs", desc: "6–12 pcs per SKU" },
              { icon: ShieldCheck, title: "GST Ready", desc: "Transparent B2B invoicing" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-line bg-white p-4">
                  <Icon className="h-5 w-5 text-gold-deep" />
                  <p className="mt-2 font-display text-sm font-semibold text-ink">
                    {item.title}
                  </p>
                  <p className="text-xs text-muted">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5">
          <form
            onSubmit={handleActivate}
            className="rounded-3xl bg-ink p-7 text-white shadow-xl space-y-4"
          >
            <div className="flex items-center gap-2 text-gold text-xs font-semibold uppercase tracking-widest">
              <Briefcase className="h-4 w-4" />
              {isTradeMode ? "Trade Session Active" : "Instant Demo Trade Access"}
            </div>
            <h2 className="font-display text-2xl font-semibold">
              Unlock Wholesale Pricing
            </h2>
            <p className="text-xs text-white/70">
              Enter your shop details below to preview live B2B trade rates and
              use our bulk MOQ order table.
            </p>

            <input
              type="text"
              placeholder="Optical Shop Name"
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              className="h-11 w-full rounded-xl border border-white/20 bg-white/10 px-4 text-sm text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
            />
            <input
              type="text"
              placeholder="GSTIN (optional for preview)"
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value })}
              className="h-11 w-full rounded-xl border border-white/20 bg-white/10 px-4 text-sm uppercase text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
            />
            <input
              type="text"
              placeholder="City / Town"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="h-11 w-full rounded-xl border border-white/20 bg-white/10 px-4 text-sm text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
            />

            <Button type="submit" variant="gold" size="lg" className="w-full">
              Enter Wholesale Catalog
              <ArrowRight className="h-4 w-4" />
            </Button>

            {isTradeMode ? (
              <div className="flex items-center justify-between pt-1 text-xs">
                <Link href="/trade/catalog" className="text-gold underline">
                  Go to Bulk Catalog
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="text-white/60 hover:text-white cursor-pointer"
                >
                  Log out
                </button>
              </div>
            ) : null}

            <ul className="space-y-1.5 border-t border-white/10 pt-4 text-[11px] text-white/75">
              {[
                "Every SKU across eyeglasses, sunglasses, kids & spare parts",
                "MOQ validation directly inside the bulk order sheet",
                "One-click WhatsApp dispatch request to our wholesale desk",
              ].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-gold" />
                  {t}
                </li>
              ))}
            </ul>
          </form>
        </div>
      </div>
    </div>
  );
}
