"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Lock,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";
import { getProductBySlug } from "@/lib/catalog";
import { computeCouponDiscount, useCartStore } from "@/store/cart";
import {
  buildCartCheckoutMessage,
  buildWhatsAppUrl,
  PAYMENT_LABELS,
  SITE_PHONE_DISPLAY,
  type PaymentMode,
} from "@/lib/whatsapp";
import { formatINR, cn } from "@/lib/format";
import { Button } from "@/components/ui/Button";

const PAYMENT_OPTIONS: {
  id: PaymentMode;
  title: string;
  desc: string;
  badge?: string;
  icon: typeof Smartphone;
  iconTint: string;
}[] = [
  {
    id: "gpay",
    title: "Google Pay (GPay)",
    desc: "Instant UPI payment request sent securely after order confirmation.",
    badge: "Fastest",
    icon: Smartphone,
    iconTint: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    id: "phonepe",
    title: "PhonePe",
    desc: "Pay quickly via PhonePe UPI — zero convenience fee.",
    icon: Smartphone,
    iconTint: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    id: "paytm",
    title: "Paytm",
    desc: "Pay via Paytm UPI, wallet, or Paytm Payments.",
    icon: Wallet,
    iconTint: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    id: "upi",
    title: "Other UPI App",
    desc: "BHIM, CRED, Amazon Pay, or any standard UPI ID.",
    icon: Smartphone,
    iconTint: "bg-surface-warm text-ink border-line",
  },
  {
    id: "card",
    title: "Credit / Debit Card",
    desc: "Visa, Mastercard & RuPay via PCI-DSS encrypted payment link (never enter card numbers here).",
    icon: CreditCard,
    iconTint: "bg-gold/15 text-gold-deep border-gold/40",
  },
  {
    id: "partial-prepaid",
    title: "Partial Prepaid (₹199 Advance)",
    desc: "Pay ₹199 via GPay / PhonePe / Paytm / UPI now, balance on delivery.",
    badge: "Recommended",
    icon: ShieldCheck,
    iconTint: "bg-success/10 text-success border-success/25",
  },
  {
    id: "cod",
    title: "Cash on Delivery (COD)",
    desc: "Confirmed with a quick WhatsApp message before dispatch.",
    icon: Wallet,
    iconTint: "bg-surface-warm text-ink-soft border-line",
  },
];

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
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("gpay");
  const [error, setError] = useState("");
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  const enriched = lines
    .map((line) => ({ line, product: getProductBySlug(line.productSlug) }))
    .filter(
      (
        x
      ): x is {
        line: (typeof lines)[number];
        product: NonNullable<ReturnType<typeof getProductBySlug>>;
      } => Boolean(x.product)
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
    if (
      !customer.name.trim() ||
      !/^\d{10}$/.test(customer.phone.replace(/\D/g, ""))
    ) {
      setError(
        "Please enter your full name and a valid 10-digit mobile number."
      );
      return;
    }
    if (
      !customer.address.trim() ||
      !customer.city.trim() ||
      !/^\d{6}$/.test(customer.pincode)
    ) {
      setError(
        "Please fill in your street address, city, and 6-digit pincode."
      );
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
          Order ready for confirmation
        </h1>
        <p className="mt-2 text-sm text-muted">
          Selected payment:{" "}
          <strong className="text-ink">{PAYMENT_LABELS[paymentMode]}</strong>.
          Click below to send your order summary and receive your secure payment
          link on WhatsApp ({SITE_PHONE_DISPLAY}).
        </p>
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-surface-warm px-3 py-1 text-[11px] font-medium text-muted">
          <Lock className="h-3 w-3 text-gold-deep" />
          Never share card PIN, CVV, or OTP on chat — use only the official payment link.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <a href={submittedUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="accent" size="lg">
              <MessageCircle className="h-4 w-4" />
              Confirm &amp; Pay via WhatsApp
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
          Secure Checkout
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
          Delivery &amp; Payment Method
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
                autoComplete="name"
                value={customer.name}
                onChange={(e) =>
                  setCustomer({ ...customer, name: e.target.value })
                }
                className="h-11 rounded-xl border border-line bg-surface px-4 text-sm"
              />
              <input
                type="tel"
                placeholder="10-digit Mobile / WhatsApp *"
                autoComplete="tel"
                value={customer.phone}
                onChange={(e) =>
                  setCustomer({ ...customer, phone: e.target.value })
                }
                className="h-11 rounded-xl border border-line bg-surface px-4 text-sm tabular-nums"
              />
            </div>
            <input
              type="text"
              placeholder="House / Flat / Street / Landmark *"
              autoComplete="street-address"
              value={customer.address}
              onChange={(e) =>
                setCustomer({ ...customer, address: e.target.value })
              }
              className="h-11 w-full rounded-xl border border-line bg-surface px-4 text-sm"
            />
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                placeholder="City *"
                autoComplete="address-level2"
                value={customer.city}
                onChange={(e) =>
                  setCustomer({ ...customer, city: e.target.value })
                }
                className="h-11 rounded-xl border border-line bg-surface px-4 text-sm"
              />
              <input
                type="text"
                placeholder="State"
                autoComplete="address-level1"
                value={customer.state}
                onChange={(e) =>
                  setCustomer({ ...customer, state: e.target.value })
                }
                className="h-11 rounded-xl border border-line bg-surface px-4 text-sm"
              />
              <input
                type="text"
                maxLength={6}
                placeholder="Pincode *"
                autoComplete="postal-code"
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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-ink">
                2. Payment Method
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success">
                <Lock className="h-3 w-3" /> Safe &amp; PCI-compliant
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {PAYMENT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = paymentMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPaymentMode(opt.id)}
                    className={cn(
                      "flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer",
                      active
                        ? "border-ink bg-surface-warm/70 ring-1 ring-ink/15"
                        : "border-line bg-surface hover:border-ink/40",
                      (opt.id === "card" || opt.id === "partial-prepaid" || opt.id === "cod") &&
                        "sm:col-span-2"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
                        opt.iconTint
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-sm font-semibold text-ink">
                          {opt.title}
                        </p>
                        {opt.badge ? (
                          <span className="rounded-full bg-gold/25 px-2 py-0.5 text-[10px] font-semibold text-ink">
                            {opt.badge}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-xs text-muted">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="rounded-xl bg-surface-warm/70 px-3.5 py-2.5 text-[11px] text-muted">
              <strong className="text-ink">Security note:</strong> We never ask
              for card numbers, CVV, PIN, or OTP directly on this form or in
              chat. Online GPay, PhonePe, Paytm, UPI, and card payments use a
              secure gateway link sent after order confirmation.
            </p>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-medium text-danger"
            >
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
                    {formatINR(
                      (line.unitPrice + (line.lens?.lensPrice ?? 0)) * line.qty
                    )}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="tabular-nums text-ink">
                  {formatINR(subtotal)}
                </span>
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

            <div className="rounded-xl border border-line bg-surface px-3.5 py-2 text-xs text-muted">
              Paying via:{" "}
              <strong className="text-ink">{PAYMENT_LABELS[paymentMode]}</strong>
            </div>

            <Button type="submit" variant="accent" size="lg" className="w-full">
              <MessageCircle className="h-4 w-4" />
              Continue to Order Confirmation
            </Button>

            <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
              {["GPay", "PhonePe", "Paytm", "UPI", "Visa", "Mastercard", "RuPay", "COD"].map(
                (label) => (
                  <span
                    key={label}
                    className="rounded-md border border-line bg-surface px-2 py-0.5"
                  >
                    {label}
                  </span>
                )
              )}
            </div>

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
