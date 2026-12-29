"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, ShieldCheck } from "lucide-react";
import { getProductBySlug } from "@/lib/catalog";
import { computeCouponDiscount, useCartStore } from "@/store/cart";
import {
  buildCartCheckoutMessage,
  buildWhatsAppUrl,
  SITE_PHONE_DISPLAY,
} from "@/lib/whatsapp";
import { formatINR, cn } from "@/lib/format";
import { Button } from "@/components/ui/Button";

export default function CheckoutPage() {
  const { lines, coupon, clear } = useCartStore();
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [paymentMode, setPaymentMode] = useState<
    "partial-prepaid" | "cod" | "upi-full"
  >("partial-prepaid");
  const [error, setError] = useState("");
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  const enriched = lines
    .map((line) => ({ line, product: getProductBySlug(line.productSlug) }))
    .filter((x): x is { line: (typeof lines)[number]; product: NonNullable<ReturnType<typeof getProductBySlug>> } =>
      Boolean(x.product)
    );

  const subtotal = enriched.reduce(
    (sum, { line }) =>
      sum + (line.unitPrice + (line.lens?.lensPrice ?? 0)) * line.qty,
    0
  );
  const discount = computeCouponDiscount(subtotal, coupon);
  const shipping = subtotal >= 799 || subtotal === 0 ? 0 : 79;
  const total = Math.max(0, subtotal - discount + shipping);

  const waUrl = buildWhatsAppUrl(
    buildCartCheckoutMessage({
      lines: enriched.map(({ line, product }) => ({
        line,
        name: product.name,
        sku: product.sku,
      })),
      subtotal,
      discount,
      shipping,
      total,
      paymentMode,
      customer,
      coupon: discount > 0 ? coupon : undefined,
    })
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer.name.trim() || !/^\d{10}$/.test(customer.phone.replace(/\D/g, ""))) {
      setError("Please enter your full name and a valid 10-digit mobile number.");
      return;
    }
    if (!customer.address.trim() || !customer.city.trim() || !/^\d{6}$/.test(customer.pincode)) {
      setError("Please fill in your street address, city, and 6-digit pincode.");
      return;
    }
    setError("");
    setSubmittedUrl(waUrl);
  };

  if (submittedUrl) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-semibold text-ink">
          Order ready for WhatsApp confirmation
        </h1>
        <p className="mt-2 text-sm text-muted">
          Click below to send your complete order summary (including any
          prescription details) directly to VIU 9 on WhatsApp ({SITE_PHONE_DISPLAY}).
          Online Razorpay checkout arrives in our next release.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <a href={submittedUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="accent" size="lg">
              <MessageCircle className="h-4 w-4" />
              Send Order on WhatsApp
            </Button>
          </a>
          <Button
            variant="outline"
            size="lg"
            onClick={() => {
              clear();
              setSubmittedUrl(null);
            }}
          >
            Clear Cart
          </Button>
        </div>
      </div>
    );
  }

  if (enriched.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink">
          Nothing to check out yet
        </h1>
        <Link href="/eyeglasses" className="mt-5 inline-block">
          <Button variant="primary">Browse Frames</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-deep">
          Checkout
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
          Delivery &amp; WhatsApp Order Confirmation
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl border border-line bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-ink">
              1. Delivery Address
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Full Name *"
                value={customer.name}
                onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                className="h-11 rounded-xl border border-line bg-surface px-4 text-sm"
              />
              <input
                type="tel"
                placeholder="10-digit Mobile / WhatsApp *"
                value={customer.phone}
                onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                className="h-11 rounded-xl border border-line bg-surface px-4 text-sm tabular-nums"
              />
            </div>
            <input
              type="text"
              placeholder="House / Flat / Street / Landmark *"
              value={customer.address}
              onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
              className="h-11 w-full rounded-xl border border-line bg-surface px-4 text-sm"
            />
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                placeholder="City *"
                value={customer.city}
                onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                className="h-11 rounded-xl border border-line bg-surface px-4 text-sm"
              />
              <input
                type="text"
                placeholder="State"
                value={customer.state}
                onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                className="h-11 rounded-xl border border-line bg-surface px-4 text-sm"
              />
              <input
                type="text"
                maxLength={6}
                placeholder="Pincode *"
                value={customer.pincode}
                onChange={(e) =>
                  setCustomer({
                    ...customer,
                    pincode: e.target.value.replace(/\D/g, ""),
                  })
                }
                className="h-11 rounded-xl border border-line bg-surface px-4 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-white p-6 space-y-3">
            <h2 className="font-display text-lg font-semibold text-ink">
              2. Payment Preference
            </h2>
            {[
              {
                id: "partial-prepaid",
                title: "Partial Prepaid (Recommended)",
                desc: "Pay ₹199 advance via UPI to confirm dispatch, balance on delivery. Cuts RTO delays.",
              },
              {
                id: "upi-full",
                title: "Full UPI / Bank Transfer",
                desc: "Priority packing & dispatch after confirmation on WhatsApp.",
              },
              {
                id: "cod",
                title: "Cash on Delivery (COD)",
                desc: "Confirmed with a quick WhatsApp message before shipping.",
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPaymentMode(opt.id as typeof paymentMode)}
                className={cn(
                  "w-full rounded-2xl border p-4 text-left transition-colors cursor-pointer",
                  paymentMode === opt.id
                    ? "border-ink bg-surface-warm/60"
                    : "border-line bg-surface hover:border-ink/40"
                )}
              >
                <p className="font-display text-sm font-semibold text-ink">
                  {opt.title}
                </p>
                <p className="mt-0.5 text-xs text-muted">{opt.desc}</p>
              </button>
            ))}
          </div>

          {error ? (
            <p className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-medium text-danger">
              {error}
            </p>
          ) : null}
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl border border-line bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-ink">
              Order Summary
            </h2>
            <ul className="divide-y divide-line text-sm">
              {enriched.map(({ line, product }) => (
                <li key={line.id} className="flex justify-between py-2.5 gap-3">
                  <div>
                    <p className="font-medium text-ink">
                      {product.name} × {line.qty}
                    </p>
                    <p className="text-xs text-muted">
                      {line.color}
                      {line.lens ? ` · ${line.lens.lensBrand}` : ""}
                    </p>
                  </div>
                  <span className="tabular-nums font-semibold">
                    {formatINR((line.unitPrice + (line.lens?.lensPrice ?? 0)) * line.qty)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2 border-t border-line pt-4 text-sm">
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
              <div className="flex justify-between border-t border-line pt-3 text-base font-bold">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(total)}</span>
              </div>
            </div>

            <Button type="submit" variant="accent" size="lg" className="w-full">
              <MessageCircle className="h-4 w-4" />
              Place Order on WhatsApp
            </Button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-gold-deep" />
              Optometrist verification &amp; 14-day return guarantee
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
