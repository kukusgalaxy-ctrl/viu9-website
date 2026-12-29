import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Briefcase,
  Check,
  Eye,
  HeartHandshake,
  MessageCircle,
  Package,
  RefreshCcw,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  getBestsellers,
  getLiveDrop,
  getPartsProducts,
  getProductsBySlugs,
} from "@/lib/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { DropCountdown } from "@/components/home/DropCountdown";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { assetPath } from "@/lib/format";

const CATEGORY_TILES = [
  {
    href: "/eyeglasses",
    label: "Eyeglasses",
    note: "From ₹649",
    img: "/images/frame-round-gold.jpg",
  },
  {
    href: "/sunglasses",
    label: "Sunglasses",
    note: "UV400 Polarized",
    img: "/images/frame-wayfarer-tortoise.jpg",
  },
  {
    href: "/screen-glasses",
    label: "Screen Glasses",
    note: "Zero-Power Blue-Cut",
    img: "/images/frame-geom-clear.jpg",
  },
  {
    href: "/kids",
    label: "Kids",
    note: "180° Flex TR90",
    img: "/images/frame-rect-black.jpg",
  },
  {
    href: "/parts",
    label: "Parts & Care",
    note: "From ₹49 (USP)",
    img: "/images/frame-cateye-rose.jpg",
    highlight: true,
  },
  {
    href: "/trade",
    label: "VIU 9 Trade",
    note: "Wholesale B2B",
    img: "/images/frame-aviator-gold.jpg",
  },
];

const SHAPES = [
  { slug: "round", label: "Round" },
  { slug: "rectangle", label: "Rectangle" },
  { slug: "cat-eye", label: "Cat-Eye" },
  { slug: "aviator", label: "Aviator" },
  { slug: "wayfarer", label: "Wayfarer" },
  { slug: "geometric", label: "Geometric" },
];

const NINE_DIFFERENTIATORS = [
  { title: "Factory-to-Face Pricing", desc: "Transparent cost breakdown — no showroom rent baked into frames." },
  { title: "Spare Parts Superstore", desc: "Nose pads, screws, hinges, temples & cases starting at ₹49." },
  { title: "Repair & Refit by Post", desc: "Send broken specs from anywhere in India; we fix & return them." },
  { title: "Face-Shape Finder", desc: "Quick quiz + camera overlay preview before you spend a rupee." },
  { title: "Weekly Limited Drops", desc: "Small batches pulled straight from our master supplier line." },
  { title: "English-First Clarity", desc: "Zero jargon, plain-language guides, human support on WhatsApp." },
  { title: "WhatsApp Commerce", desc: "Ask, send Rx photo, order, and track straight inside WhatsApp." },
  { title: "Honest Lens Brands", desc: "Essilor Crizal, Zeiss & Hoya named openly — zero forced upsells." },
  { title: "Lifetime Screws & Pads", desc: "Free replacements for VIU 9 frame owners — costs us paise, earns trust." },
];

export default function HomePage() {
  const bestsellers = getBestsellers(4);
  const liveDrop = getLiveDrop();
  const dropProducts = liveDrop ? getProductsBySlugs(liveDrop.productSlugs) : [];
  const featuredParts = getPartsProducts().slice(0, 4);

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* 1. HERO — Editorial Split on Logo Cream Canvas */}
      <section className="relative overflow-hidden border-b border-line bg-surface">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-gold/15 px-3.5 py-1 text-xs font-semibold tracking-wide text-ink">
              <Sparkles className="h-3.5 w-3.5 text-gold-deep" />
              <span>Wholesale-Direct Eyewear · Est. by Optical Traders</span>
            </div>

            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
              Designer eyewear at{" "}
              <span className="text-gold-deep">wholesale prices</span>, straight
              from the source.
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              Lenskart&apos;s online convenience meets Titan-grade lens honesty —
              without showroom markups. Shop frames, polarized shades,{" "}
              <strong className="text-ink">genuine spare parts</strong>, and
              India&apos;s B2B optical trade portal.
            </p>

            {/* Price honesty bar */}
            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-xs max-w-md">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                  Typical Mall / Chain
                </p>
                <p className="font-display text-lg font-medium text-muted line-through tabular-nums">
                  ₹3,499
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-gold-deep" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-accent-deep">
                  VIU 9 Direct
                </p>
                <p className="font-display text-2xl font-bold text-ink tabular-nums">
                  ₹1,199
                </p>
              </div>
              <div className="ml-auto hidden sm:block">
                <Badge tone="success">Save 66%</Badge>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/eyeglasses">
                <Button variant="primary" size="lg">
                  Shop Eyeglasses
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/parts">
                <Button variant="accent" size="lg">
                  Parts from ₹49
                </Button>
              </Link>
              <Link href="/trade">
                <Button variant="outline" size="lg">
                  <Briefcase className="h-4 w-4" />
                  B2B Trade
                </Button>
              </Link>
            </div>
          </div>

          {/* Right studio showcase mosaic */}
          <div className="relative lg:col-span-6">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <Link
                href="/product/aurum-round-gold"
                className="group relative col-span-2 overflow-hidden rounded-3xl border border-line bg-white shadow-sm"
              >
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={assetPath("/images/frame-round-gold.jpg")}
                    alt="Aurum Round Champagne Gold eyeglasses"
                    fill
                    priority
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-2xl bg-white/92 backdrop-blur-sm border border-line px-4 py-2.5">
                  <div>
                    <p className="font-display text-sm font-semibold text-ink">
                      Aurum Round · Titanium Alloy
                    </p>
                    <p className="text-xs text-muted">Drop 09 · 13g featherlight</p>
                  </div>
                  <span className="font-display text-sm font-bold text-ink tabular-nums">
                    ₹1,199
                  </span>
                </div>
              </Link>

              <Link
                href="/product/solis-wayfarer-tortoise"
                className="group overflow-hidden rounded-2xl border border-line bg-white"
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={assetPath("/images/frame-wayfarer-tortoise.jpg")}
                    alt="Solis Wayfarer tortoise sunglasses"
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="px-3 py-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink">Solis Sun</span>
                  <span className="tabular-nums text-muted">₹1,299</span>
                </div>
              </Link>

              <Link
                href="/product/celeste-cateye-terracotta"
                className="group overflow-hidden rounded-2xl border border-line bg-white"
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={assetPath("/images/frame-cateye-rose.jpg")}
                    alt="Celeste Cat-Eye rose terracotta eyeglasses"
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="px-3 py-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink">Celeste Wire</span>
                  <span className="tabular-nums text-muted">₹1,099</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick Category Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORY_TILES.map((tile) => (
            <Link
              key={tile.href}
              href={tile.href}
              className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all hover:border-ink/40 hover:shadow-md"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                <Image
                  src={assetPath(tile.img)}
                  alt={tile.label}
                  fill
                  sizes="(max-width: 768px) 50vw, 16vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {tile.highlight ? (
                  <span className="absolute right-2 top-2 rounded-full bg-accent px-2 py-0.5 text-[9px] font-bold uppercase text-ink">
                    Unique
                  </span>
                ) : null}
              </div>
              <div className="p-3 text-center">
                <p className="font-display text-sm font-semibold text-ink">
                  {tile.label}
                </p>
                <p className="text-[11px] text-muted">{tile.note}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Trust Bar */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-4 rounded-3xl border border-line bg-white p-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Eye,
              title: "Optometrist Checked",
              desc: "Every power verified + free remake promise",
            },
            {
              icon: RefreshCcw,
              title: "14-Day Easy Returns",
              desc: "Hassle-free exchanges across India",
            },
            {
              icon: Wrench,
              title: "Lifetime Screws & Pads",
              desc: "Free replacements for VIU 9 frames",
            },
            {
              icon: ShieldCheck,
              title: "Honest Lens Brands",
              desc: "Essilor, Zeiss & Hoya — no upsell traps",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-warm text-gold-deep">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-sm font-semibold text-ink">
                    {item.title}
                  </p>
                  <p className="text-xs text-muted">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Live Weekly Drop Countdown */}
      {liveDrop ? (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <DropCountdown
            targetIso={liveDrop.endsAt}
            code={liveDrop.code}
            title={liveDrop.title}
            claimed={liveDrop.claimed}
            batchSize={liveDrop.batchSize}
          />
          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
            {dropProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}

      {/* 5. Shop by Frame Shape */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-deep">
              Silhouettes
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              Shop by frame shape
            </h2>
          </div>
          <Link
            href="/face-shape"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-accent-deep"
          >
            <ScanFace className="h-4 w-4 text-gold-deep" />
            Not sure? Try Face-Shape Finder
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {SHAPES.map((sh) => (
            <Link
              key={sh.slug}
              href={`/eyeglasses?shape=${sh.slug}`}
              className="group flex flex-col items-center justify-center rounded-2xl border border-line bg-white px-4 py-6 text-center transition-all hover:border-ink hover:bg-ink hover:text-white"
            >
              <span className="font-display text-base font-semibold">
                {sh.label}
              </span>
              <span className="mt-1 text-xs text-muted group-hover:text-gold">
                Explore →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. Bestsellers */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-deep">
              Wholesale Favourites
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              Most-ordered frames
            </h2>
          </div>
          <Link
            href="/eyeglasses"
            className="inline-flex items-center gap-1 text-sm font-semibold text-ink hover:text-accent-deep"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {bestsellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 7. Spare Parts Strip — Unique Advantage */}
      <section className="border-y border-line bg-surface-warm/70 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
            <div className="max-w-xl">
              <Badge tone="accent">What Lenskart &amp; Titan Don&apos;t Sell</Badge>
              <h2 className="mt-3 font-display text-2xl font-semibold text-ink sm:text-3xl">
                Fix your specs: genuine parts from ₹49
              </h2>
              <p className="mt-2 text-sm text-muted">
                Lost a screw? Bent a temple arm? Tired of red nose marks? Order
                the exact commercial-grade parts opticians use — or mail us your
                frame for a full workshop repair.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/parts">
                <Button variant="primary" size="md">
                  <Package className="h-4 w-4" />
                  Browse All Parts
                </Button>
              </Link>
              <Link href="/repair">
                <Button variant="outline" size="md">
                  <Wrench className="h-4 w-4" />
                  Repair by Post
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
            {featuredParts.map((part) => (
              <ProductCard key={part.id} product={part} />
            ))}
          </div>
        </div>
      </section>

      {/* 8. Two-Engine Comparison: Why VIU 9 */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-deep">
            Why VIU 9
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
            9 ways we beat the showroom model
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {NINE_DIFFERENTIATORS.map((d, i) => (
            <div
              key={d.title}
              className="rounded-2xl border border-line bg-white p-5 transition-colors hover:border-gold"
            >
              <span className="font-display text-xs font-bold text-gold-deep tabular-nums">
                0{i + 1}
              </span>
              <h3 className="mt-2 font-display text-base font-semibold text-ink">
                {d.title}
              </h3>
              <p className="mt-1 text-sm text-muted">{d.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Founder Story + B2B Trade Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Family Story */}
          <div className="flex flex-col justify-between rounded-3xl border border-line bg-white p-7 sm:p-9">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-surface-warm px-3 py-1 text-xs font-medium text-ink-soft">
                <HeartHandshake className="h-3.5 w-3.5 text-gold-deep" />
                Family Wholesale Roots
              </div>
              <h2 className="mt-4 font-display text-2xl font-semibold text-ink sm:text-3xl">
                Built from a real wholesale optical counter — not a VC slide deck.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                My father built his optical wholesale business supplying frames,
                sunglasses, and every tiny hinge, pad, and screw. When giant
                chains squeezed independent shops, we decided to bring our
                wholesale catalog online — serving shoppers honestly and giving
                small optical shops a digital supplier that actually backs them.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/about">
                <Button variant="outline" size="md">
                  Read Our Story
                </Button>
              </Link>
              <a
                href={buildWhatsAppUrl("Hello VIU 9! I'd love to talk directly with your team.")}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="ghost" size="md">
                  <MessageCircle className="h-4 w-4 text-gold-deep" />
                  Chat with Us
                </Button>
              </a>
            </div>
          </div>

          {/* B2B Trade CTA */}
          <div className="flex flex-col justify-between rounded-3xl bg-ink p-7 text-white sm:p-9">
            <div>
              <Badge tone="dark-gold">VIU 9 Trade · B2B Portal</Badge>
              <h2 className="mt-4 font-display text-2xl font-semibold sm:text-3xl">
                Own an optical shop? Buy wholesale online.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                Big brands compete against your store. VIU 9 supplies it. Access
                live trade pricing, low MOQ packs, spare-part bins, GST
                invoices, and quick WhatsApp reorders.
              </p>
              <ul className="mt-4 space-y-1.5 text-xs text-white/85">
                {[
                  "Direct trade rates starting from ₹205/frame",
                  "Spare parts & hinges from ₹12/pc wholesale",
                  "Fast pan-India dispatch with transparent MOQ",
                ].map((pt) => (
                  <li key={pt} className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-gold" />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/trade">
                <Button variant="gold" size="md">
                  Open Trade Portal
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/trade/catalog">
                <Button
                  variant="outline"
                  size="md"
                  className="border-white/30 text-white hover:bg-white/10 hover:border-white"
                >
                  Preview Bulk Rates
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
