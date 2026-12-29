"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Eye,
  Heart,
  MessageCircle,
  ScanFace,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wrench,
} from "lucide-react";
import type { LensOption, Prescription, Product } from "@/lib/types";
import { ProductVisual } from "./ProductVisual";
import { ProductCard } from "./ProductCard";
import { SizeDiagram } from "./SizeDiagram";
import { LensConfigurator } from "@/components/lens/LensConfigurator";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Price, RatingPill } from "@/components/ui/Price";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { useTradeStore } from "@/store/trade";
import { buildQuickProductMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn, formatINR } from "@/lib/format";

export function ProductDetailClient({
  product,
  compatibleParts,
  similar,
}: {
  product: Product;
  compatibleParts: Product[];
  similar: Product[];
}) {
  const [colorIdx, setColorIdx] = useState(0);
  const [lensOpen, setLensOpen] = useState(false);
  const [pincode, setPincode] = useState("");
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const [addedToast, setAddedToast] = useState("");

  const addLine = useCartStore((s) => s.addLine);
  const { slugs, toggle } = useWishlistStore();
  const isTradeMode = useTradeStore((s) => s.isTradeMode);

  const activeColor = product.colors[colorIdx] ?? product.colors[0];
  const isWished = slugs.includes(product.slug);

  const notifyAdded = (label: string) => {
    setAddedToast(label);
    setTimeout(() => setAddedToast(""), 2400);
  };

  const handleFrameOnly = () => {
    addLine({
      productSlug: product.slug,
      color: activeColor.name,
      qty: isTradeMode ? product.wholesale.moq : 1,
      unitPrice: isTradeMode ? product.wholesale.price : product.price,
      isWholesale: isTradeMode,
    });
    notifyAdded(
      isTradeMode
        ? `Added ${product.wholesale.moq} pcs (MOQ) at trade price`
        : `${product.name} added to cart`
    );
  };

  const handleLensConfirm = (payload: {
    option: LensOption;
    prescription?: Prescription | "upload-later" | "email-later";
  }) => {
    addLine({
      productSlug: product.slug,
      color: activeColor.name,
      qty: 1,
      unitPrice: product.price,
      lens: {
        optionId: payload.option.id,
        optionLabel: payload.option.tier,
        lensBrand: payload.option.brand,
        lensPrice: payload.option.price,
        prescription: payload.prescription,
      },
    });
    notifyAdded(`${product.name} + ${payload.option.brand} added to cart`);
  };

  const checkPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode)) {
      setPinMsg("Please enter a valid 6-digit Indian pincode.");
      return;
    }
    setPinMsg(
      product.shipsToday
        ? `Delivery available to ${pincode} — dispatches today, arrives in 3–5 days (COD & partial prepaid supported).`
        : `Delivery available to ${pincode} in 4–7 business days.`
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-16">
      {/* Breadcrumb */}
      <nav className="text-xs text-muted flex items-center gap-2">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span>/</span>
        <Link
          href={product.category === "parts" ? "/parts" : `/${product.category}`}
          className="capitalize hover:text-ink"
        >
          {product.category.replace("-", " ")}
        </Link>
        <span>/</span>
        <span className="text-ink font-medium">{product.name}</span>
      </nav>

      {/* Main Split */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative overflow-hidden rounded-3xl border border-line bg-white">
            <ProductVisual
              product={product}
              colorHex={activeColor.hex}
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="aspect-[4/3]"
            />
            <div className="absolute left-4 top-4 flex gap-2">
              {product.dropId === "drop-09" ? (
                <Badge tone="accent">Drop 09 Limited</Badge>
              ) : null}
              {product.shipsToday ? (
                <Badge tone="success">
                  <Truck className="h-3 w-3" /> Ships today
                </Badge>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => toggle(product.slug)}
              aria-label="Toggle wishlist"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white/95 cursor-pointer"
            >
              <Heart
                className={cn(
                  "h-4 w-4",
                  isWished ? "fill-accent text-accent-deep" : "text-ink"
                )}
              />
            </button>
          </div>

          {product.category !== "parts" ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4">
              <div className="flex items-center gap-3">
                <ScanFace className="h-5 w-5 text-gold-deep" />
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Suits: {product.suits.map((s) => s[0].toUpperCase() + s.slice(1)).join(", ")} faces
                  </p>
                  <p className="text-xs text-muted">
                    Preview this {product.shape} silhouette on your camera
                  </p>
                </div>
              </div>
              <Link href={`/face-shape?try=${product.slug}`}>
                <Button variant="outline" size="sm">
                  Try On Preview
                </Button>
              </Link>
            </div>
          ) : null}
        </div>

        {/* Info & CTAs */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-gold-deep">
                {product.material} · {product.sku}
              </span>
              <RatingPill rating={product.rating} reviews={product.reviews} />
            </div>
            <h1 className="mt-2 font-display text-3xl font-semibold text-ink">
              {product.name}
            </h1>
            <p className="mt-1 text-sm text-muted">{product.tagline}</p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-4">
            <Price
              amount={product.price}
              compareAt={product.compareAt}
              wholesale={product.wholesale}
              showTrade={isTradeMode}
              size="lg"
            />
            {!isTradeMode ? (
              <p className="mt-1.5 text-xs text-muted">
                Wholesale trade rate:{" "}
                <Link href="/trade" className="font-semibold text-gold-deep hover:underline">
                  Login to VIU 9 Trade
                </Link>{" "}
                for MOQ bulk pricing.
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-gold-deep font-medium">
                Active Trade Account — pack of {product.wholesale.packSize} pcs (excl. GST)
              </p>
            )}
          </div>

          {/* Color picker */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Colour: <span className="text-ink normal-case">{activeColor.name}</span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {product.colors.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColorIdx(idx)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                    idx === colorIdx
                      ? "border-ink bg-white ring-2 ring-gold/50"
                      : "border-line bg-surface hover:border-ink/50"
                  )}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-ink/20"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Main CTAs */}
          <div className="space-y-2.5">
            {product.category !== "parts" && !isTradeMode ? (
              <Button
                variant="accent"
                size="lg"
                className="w-full"
                onClick={() => setLensOpen(true)}
              >
                <Eye className="h-4 w-4" />
                Select Lenses &amp; Power
              </Button>
            ) : null}

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Button
                variant={product.category === "parts" || isTradeMode ? "primary" : "outline"}
                size="lg"
                onClick={handleFrameOnly}
              >
                <ShoppingBag className="h-4 w-4" />
                {isTradeMode
                  ? `Add MOQ (${product.wholesale.moq})`
                  : product.category === "parts"
                    ? `Add to Cart · ${formatINR(product.price)}`
                    : "Add Frame Only"}
              </Button>

              <a
                href={buildWhatsAppUrl(
                  buildQuickProductMessage(
                    product.name,
                    product.sku,
                    activeColor.name,
                    isTradeMode ? product.wholesale.price : product.price,
                    isTradeMode
                  )
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <Button variant="primary" size="lg" className="w-full">
                  <MessageCircle className="h-4 w-4 text-gold" />
                  Order on WhatsApp
                </Button>
              </a>
            </div>

            {addedToast ? (
              <div
                role="status"
                className="flex items-center justify-between rounded-xl bg-success/12 border border-success/30 px-4 py-2.5 text-xs font-medium text-success"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4" /> {addedToast}
                </span>
                <Link href="/cart" className="underline font-semibold">
                  View Cart
                </Link>
              </div>
            ) : null}
          </div>

          {/* Description & highlights */}
          <div className="space-y-3 border-t border-line pt-5">
            <p className="text-sm leading-relaxed text-ink-soft">
              {product.description}
            </p>
            <ul className="space-y-2">
              {product.highlights.map((h) => (
                <li
                  key={h}
                  className="flex items-start gap-2 text-xs text-ink-soft"
                >
                  <Check className="h-4 w-4 shrink-0 text-gold-deep mt-0.5" />
                  {h}
                </li>
              ))}
            </ul>
          </div>

          {/* Pincode checker */}
          <form onSubmit={checkPincode} className="space-y-2 rounded-2xl border border-line bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Check Delivery &amp; COD
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit pincode"
                className="h-10 flex-1 rounded-full border border-line bg-surface px-4 text-sm tabular-nums"
              />
              <Button variant="outline" size="sm" type="submit" className="h-10 px-5">
                Check
              </Button>
            </div>
            {pinMsg ? (
              <p className="text-xs text-success font-medium">{pinMsg}</p>
            ) : null}
          </form>

          {/* Guarantees */}
          <div className="grid grid-cols-2 gap-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-gold-deep" /> 1-year defect warranty
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wrench className="h-4 w-4 text-gold-deep" /> Free lifetime screws/pads
            </span>
          </div>
        </div>
      </div>

      {/* Exact Dimensions Diagram */}
      {product.category !== "parts" ? <SizeDiagram product={product} /> : null}

      {/* Matching Spare Parts (USP) */}
      {compatibleParts.length > 0 ? (
        <section>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-deep">
                Keep It Like New
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
                Matching spare parts &amp; care
              </h2>
            </div>
            <Link href="/parts" className="text-sm font-semibold text-ink hover:underline">
              All parts →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
            {compatibleParts.map((part) => (
              <ProductCard key={part.id} product={part} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Similar Frames */}
      {similar.length > 0 ? (
        <section>
          <h2 className="mb-6 font-display text-2xl font-semibold text-ink">
            You might also like
          </h2>
          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
            {similar.map((s) => (
              <ProductCard key={s.id} product={s} />
            ))}
          </div>
        </section>
      ) : null}

      <LensConfigurator
        open={lensOpen}
        onClose={() => setLensOpen(false)}
        product={product}
        colorName={activeColor.name}
        onConfirm={handleLensConfirm}
      />
    </div>
  );
}
