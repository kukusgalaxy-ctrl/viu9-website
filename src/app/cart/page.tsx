"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { getProductBySlug } from "@/lib/catalog";
import { computeCouponDiscount, useCartStore } from "@/store/cart";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { ProductVisual } from "@/components/product/ProductVisual";
import { Badge } from "@/components/ui/Badge";

export default function CartPage() {
  const { lines, coupon, updateQty, removeLine, setCoupon } = useCartStore();
  const [couponInput, setCouponInput] = useState(coupon);
  const [couponMsg, setCouponMsg] = useState("");

  const enriched = lines
    .map((line) => ({ line, product: getProductBySlug(line.productSlug) }))
    .filter((x) => Boolean(x.product));

  const subtotal = enriched.reduce(
    (sum, { line }) =>
      sum + (line.unitPrice + (line.lens?.lensPrice ?? 0)) * line.qty,
    0
  );
  const discount = computeCouponDiscount(subtotal, coupon);
  const shipping = subtotal >= 799 || subtotal === 0 ? 0 : 79;
  const total = Math.max(0, subtotal - discount + shipping);

  const applyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    setCoupon(code);
    const d = computeCouponDiscount(subtotal, code);
    if (!code) {
      setCouponMsg("");
    } else if (d > 0) {
      setCouponMsg(`Applied ${code}: saved ${formatINR(d)}!`);
    } else {
      setCouponMsg("Try FIRST200 (₹999+), VIU10 (10% off), or PARTS50 (₹299+).");
    }
  };

  if (enriched.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface-warm text-gold-deep">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-semibold text-ink">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-muted">
          Explore designer frames at wholesale-direct prices or pick up spare
          parts starting at ₹49.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/eyeglasses">
            <Button variant="primary" size="lg">
              Shop Eyeglasses
            </Button>
          </Link>
          <Link href="/parts">
            <Button variant="outline" size="lg">
              Browse Parts
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const itemCount = enriched.reduce((a, x) => a + x.line.qty, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold text-ink">
        Your Bag ({itemCount} {itemCount === 1 ? "item" : "items"})
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-4">
          {enriched.map(({ line, product }) => {
            if (!product) return null;
            const unitTotal = line.unitPrice + (line.lens?.lensPrice ?? 0);
            return (
              <div
                key={line.id}
                className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center"
              >
                <Link
                  href={`/product/${product.slug}`}
                  className="w-full shrink-0 overflow-hidden rounded-xl sm:w-36"
                >
                  <ProductVisual product={product} />
                </Link>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/product/${product.slug}`}
                      className="font-display text-base font-semibold text-ink hover:underline"
                    >
                      {product.name}
                    </Link>
                    {line.isWholesale ? (
                      <Badge tone="gold">Trade B2B</Badge>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted">
                    Colour: {line.color} · SKU: {product.sku}
                  </p>
                  <p className="text-xs text-ink-soft">
                    Frame: {formatINR(line.unitPrice)}
                    {line.lens
                      ? ` + ${line.lens.lensBrand} (${line.lens.optionLabel}): ${formatINR(line.lens.lensPrice)}`
                      : " (Frame only)"}
                  </p>
                  {line.lens?.prescription ? (
                    <p className="text-[11px] text-muted">
                      {line.lens.prescription === "upload-later"
                        ? "Rx: Will send photo on WhatsApp"
                        : line.lens.prescription === "email-later"
                          ? "Rx: Will email later"
                          : `Rx: OD ${line.lens.prescription.right.sph}/${line.lens.prescription.right.cyl}×${line.lens.prescription.right.axis} | OS ${line.lens.prescription.left.sph}/${line.lens.prescription.left.cyl}×${line.lens.prescription.left.axis}`}
                    </p>
                  ) : null}

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center rounded-full border border-line bg-surface">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateQty(line.id, line.qty - 1)}
                        className="p-2 text-ink hover:text-accent-deep cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-xs font-semibold tabular-nums">
                        {line.qty}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateQty(line.id, line.qty + 1)}
                        className="p-2 text-ink hover:text-accent-deep cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-display text-base font-bold tabular-nums text-ink">
                        {formatINR(unitTotal * line.qty)}
                      </span>
                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() => removeLine(line.id)}
                        className="text-muted hover:text-danger cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sticky Bill Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 space-y-5 rounded-3xl border border-line bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-ink">
              Order Summary
            </h2>

            <form onSubmit={applyCoupon} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon (FIRST200 / VIU10)"
                  className="h-10 flex-1 rounded-full border border-line bg-surface px-4 text-xs uppercase tracking-wider"
                />
                <Button variant="outline" size="sm" type="submit" className="h-10 px-4">
                  Apply
                </Button>
              </div>
              {couponMsg ? (
                <p className="text-[11px] font-medium text-gold-deep">
                  {couponMsg}
                </p>
              ) : null}
            </form>

            <div className="space-y-2.5 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="tabular-nums text-ink">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 ? (
                <div className="flex justify-between text-success">
                  <span>Discount ({coupon})</span>
                  <span className="tabular-nums">-{formatINR(discount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-muted">
                <span>Shipping</span>
                <span className="tabular-nums text-ink">
                  {shipping === 0 ? "FREE" : formatINR(shipping)}
                </span>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-bold text-ink">
                <span>Total (incl. GST)</span>
                <span className="tabular-nums">{formatINR(total)}</span>
              </div>
            </div>

            <Link href="/checkout" className="block">
              <Button variant="accent" size="lg" className="w-full">
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>

            <p className="text-center text-[11px] text-muted">
              Free shipping on orders ₹799+ · COD &amp; partial prepaid available
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
