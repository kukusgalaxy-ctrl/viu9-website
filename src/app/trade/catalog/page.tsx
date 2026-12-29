"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, MessageCircle, ShieldCheck } from "lucide-react";
import { getProducts } from "@/lib/catalog";
import { useTradeStore } from "@/store/trade";
import { buildTradeOrderMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function TradeCatalogPage() {
  const { isTradeMode, shopName, gstin, city, login } = useTradeStore();
  const products = useMemo(() => getProducts(), []);
  const [filterCat, setFilterCat] = useState<string>("all");
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});
  const [error, setError] = useState("");

  const visible = useMemo(
    () =>
      filterCat === "all"
        ? products
        : products.filter((p) => p.category === filterCat),
    [products, filterCat]
  );

  const selectedRows = useMemo(() => {
    return products
      .filter((p) => (qtyMap[p.slug] ?? 0) > 0)
      .map((p) => ({
        product: p,
        qty: qtyMap[p.slug] ?? 0,
        belowMoq: (qtyMap[p.slug] ?? 0) < p.wholesale.moq,
        lineTotal: (qtyMap[p.slug] ?? 0) * p.wholesale.price,
      }));
  }, [products, qtyMap]);

  const moqViolations = selectedRows.filter((r) => r.belowMoq);
  const total = selectedRows.reduce((s, r) => s + r.lineTotal, 0);

  const handleSendOrder = () => {
    if (selectedRows.length === 0) {
      setError("Enter a quantity for at least one SKU to build a trade order.");
      return;
    }
    if (moqViolations.length > 0) {
      setError(
        `Please meet minimum order quantity (MOQ) for: ${moqViolations
          .map((m) => `${m.product.name} (min ${m.product.wholesale.moq})`)
          .join(", ")}`
      );
      return;
    }
    setError("");
    const url = buildWhatsAppUrl(
      buildTradeOrderMessage({
        shopName: shopName || "Partner Optical Studio",
        gstin: gstin || "Pending",
        city: city || "India",
        rows: selectedRows.map((r) => ({
          name: r.product.name,
          sku: r.product.sku,
          color: r.product.colors[0]?.name ?? "Assorted",
          qty: r.qty,
          unitPrice: r.product.wholesale.price,
        })),
        total,
      })
    );
    window.open(url, "_blank", "noopener,noreferrer");
  };

  if (!isTradeMode) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-5">
        <Badge tone="gold">Trade Access Required</Badge>
        <h1 className="font-display text-3xl font-semibold text-ink">
          Unlock Wholesale Trade Rates
        </h1>
        <p className="text-sm text-muted">
          Retail shoppers see MRP pricing. Activate your demo trade account to
          inspect wholesale rates, MOQ packs, and bulk ordering.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            variant="gold"
            size="lg"
            onClick={() =>
              login({
                shopName: "Demo Optical Counter",
                gstin: "29DEMO9182K1Z4",
                city: "Bengaluru",
              })
            }
          >
            Activate Demo Trade View
          </Button>
          <Link href="/trade">
            <Button variant="outline" size="lg">
              Enter Shop Details
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6 pb-28">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <Badge tone="gold">Trade Mode Active · {shopName}</Badge>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">
            Wholesale Bulk Order Sheet
          </h1>
          <p className="mt-1 text-xs text-muted">
            GSTIN: {gstin} · Rates shown exclude GST · MOQ enforced per SKU
          </p>
        </div>

        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          aria-label="Filter trade category"
          className="rounded-full border border-line bg-white px-4 py-2.5 text-xs font-semibold leading-normal text-ink"
        >
          <option value="all">All Categories ({products.length})</option>
          <option value="eyeglasses">Eyeglasses</option>
          <option value="sunglasses">Sunglasses</option>
          <option value="screen-glasses">Screen Glasses</option>
          <option value="kids">Kids</option>
          <option value="parts">Spare Parts &amp; Care</option>
        </select>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-danger/30 bg-danger/10 p-4 text-xs font-medium text-danger"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : null}

      {/* Bulk Order Table */}
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line bg-surface-warm/70 text-[11px] uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">SKU / Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">MRP</th>
              <th className="px-4 py-3 text-right">Trade Rate</th>
              <th className="px-4 py-3 text-center">MOQ</th>
              <th className="px-4 py-3 text-center">Order Qty</th>
              <th className="px-4 py-3 text-right">Line Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.map((p) => {
              const q = qtyMap[p.slug] ?? 0;
              const invalid = q > 0 && q < p.wholesale.moq;
              return (
                <tr key={p.id} className="hover:bg-surface/60">
                  <td className="px-4 py-3">
                    <Link
                      href={`/product/${p.slug}`}
                      className="font-semibold text-ink hover:underline"
                    >
                      {p.name}
                    </Link>
                    <p className="text-[11px] text-muted">
                      {p.sku} · {p.material}
                    </p>
                  </td>
                  <td className="px-4 py-3 capitalize text-xs text-muted">
                    {p.category.replace("-", " ")}
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-muted line-through tabular-nums">
                    {formatINR(p.price)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-ink">
                    {formatINR(p.wholesale.price)}
                  </td>
                  <td className="px-4 py-3 text-center text-xs tabular-nums text-gold-deep font-semibold">
                    {p.wholesale.moq}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={q === 0 ? "" : q}
                      placeholder={`Min ${p.wholesale.moq}`}
                      aria-label={`Quantity for ${p.name}`}
                      onChange={(e) => {
                        const v = Math.max(0, Number(e.target.value) || 0);
                        setQtyMap({ ...qtyMap, [p.slug]: v });
                        setError("");
                      }}
                      className={`h-9 w-24 rounded-lg border px-2 text-center text-xs tabular-nums ${
                        invalid
                          ? "border-danger bg-danger/5 text-danger"
                          : "border-line bg-surface text-ink"
                      }`}
                    />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-ink">
                    {q > 0 ? formatINR(q * p.wholesale.price) : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Sticky Trade Checkout Bar */}
      <div className="fixed bottom-14 left-0 right-0 z-30 border-t border-line bg-ink px-4 py-3 text-white shadow-2xl lg:bottom-0">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-sm">
            <span className="inline-flex items-center gap-1.5 text-white/80">
              <ShieldCheck className="h-4 w-4 text-gold" />
              <strong className="text-white tabular-nums">{selectedRows.length}</strong>{" "}
              {selectedRows.length === 1 ? "SKU" : "SKUs"} selected
            </span>
            <span className="text-white/40">|</span>
            <span>
              Est. Subtotal:{" "}
              <strong className="text-gold tabular-nums">
                {formatINR(total)}
              </strong>{" "}
              <span className="text-[11px] text-white/60">(excl. GST)</span>
            </span>
          </div>

          <Button variant="gold" size="md" onClick={handleSendOrder}>
            <MessageCircle className="h-4 w-4" />
            Send Wholesale Order on WhatsApp
          </Button>
        </div>
      </div>
    </div>
  );
}
