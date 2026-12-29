"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  Heart,
  Menu,
  ShoppingBag,
  User,
  X,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { SearchBar } from "./SearchBar";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { useTradeStore } from "@/store/trade";
import { buildWhatsAppUrl, SITE_PHONE_DISPLAY } from "@/lib/whatsapp";
import { cn, assetPath } from "@/lib/format";

const NAV_LINKS = [
  { href: "/eyeglasses", label: "Eyeglasses" },
  { href: "/sunglasses", label: "Sunglasses" },
  { href: "/screen-glasses", label: "Screen Glasses" },
  { href: "/kids", label: "Kids" },
  { href: "/parts", label: "Parts & Care", badge: "USP" },
  { href: "/drops", label: "Weekly Drops" },
  { href: "/repair", label: "Repair by Post" },
  { href: "/face-shape", label: "Face Finder" },
];

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = useCartStore((s) => s.lines.reduce((acc, l) => acc + l.qty, 0));
  const wishCount = useWishlistStore((s) => s.slugs.length);
  const { isTradeMode, shopName } = useTradeStore();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-line bg-surface/95 backdrop-blur-md">
      {/* Top Announcement Bar */}
      <div className="bg-ink text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 text-[11px] tracking-wide sm:px-6">
          <p className="truncate">
            <span className="text-gold font-semibold">FACTORY-TO-FACE</span>
            <span className="mx-2 text-white/35">|</span>
            <span>Free lifetime nose-pad &amp; screw replacements</span>
            <span className="hidden md:inline mx-2 text-white/35">|</span>
            <span className="hidden md:inline">Use code <strong className="text-gold">FIRST200</strong> on orders ₹999+</span>
          </p>
          <a
            href={buildWhatsAppUrl("Hello VIU 9! I have a question about frames or wholesale orders.")}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 shrink-0 text-white/90 hover:text-gold transition-colors"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>{SITE_PHONE_DISPLAY}</span>
          </a>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-ink lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="VIU 9 Home">
            <Image
              src={assetPath("/images/viu9-mark.png")}
              alt="VIU 9 monogram"
              width={44}
              height={36}
              priority
              className="h-9 w-auto object-contain"
            />
            <span className="font-display text-xl font-medium tracking-[0.14em] text-ink">
              VIU 9
            </span>
          </Link>
        </div>

        {/* Desktop Search */}
        <div className="hidden flex-1 max-w-md px-4 lg:block">
          <SearchBar />
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href={isTradeMode ? "/trade/catalog" : "/trade"}
            className={cn(
              "hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors",
              isTradeMode
                ? "border-gold bg-gold/20 text-ink"
                : "border-line bg-white text-ink hover:border-ink"
            )}
          >
            <Briefcase className="h-3.5 w-3.5 text-gold-deep shrink-0" />
            <span className="max-w-[140px] truncate">
              {isTradeMode ? `Trade: ${shopName}` : "Trade Login"}
            </span>
          </Link>

          <Link
            href="/account"
            aria-label="Account"
            className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-ink hover:border-ink transition-colors"
          >
            <User className="h-4 w-4" />
          </Link>

          <Link
            href="/account#wishlist"
            aria-label="Wishlist"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-ink hover:border-ink transition-colors"
          >
            <Heart className="h-4 w-4" />
            {wishCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-ink tabular-nums">
                {wishCount}
              </span>
            ) : null}
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="relative inline-flex h-10 items-center gap-2 rounded-full bg-ink px-3.5 text-xs font-medium text-white hover:bg-ink-soft transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-ink tabular-nums">
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile Search */}
      <div className="px-4 pb-2.5 lg:hidden">
        <SearchBar />
      </div>

      {/* Desktop Category Nav Bar */}
      <nav
        aria-label="Primary categories"
        className="hidden border-t border-line/80 bg-surface lg:block"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[13px] font-medium transition-colors",
                    active
                      ? "text-ink after:absolute after:bottom-0 after:left-3.5 after:right-3.5 after:h-0.5 after:bg-gold"
                      : "text-muted hover:text-ink"
                  )}
                >
                  <span>{link.label}</span>
                  {link.badge ? (
                    <span className="rounded-full bg-accent/25 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-ink">
                      {link.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold-deep" />
            Our Wholesale Story
          </Link>
        </div>
      </nav>

      {/* Mobile Slide-Out Drawer */}
      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-ink/50 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 flex w-80 max-w-[85vw] flex-col bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-2">
                <Image
                  src={assetPath("/images/viu9-mark.png")}
                  alt="VIU 9"
                  width={36}
                  height={30}
                  className="h-7 w-auto"
                />
                <span className="font-display text-lg tracking-[0.14em]">VIU 9</span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="rounded-full p-2 text-ink hover:bg-surface-warm cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-ink hover:bg-surface-warm"
                  >
                    <span>{link.label}</span>
                    {link.badge ? (
                      <span className="rounded-full bg-accent/25 px-2 py-0.5 text-[10px] font-semibold">
                        {link.badge}
                      </span>
                    ) : null}
                  </Link>
                ))}
                <div className="my-3 border-t border-line" />
                <Link
                  href="/trade"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl bg-gold/20 px-3 py-3 text-sm font-semibold text-ink"
                >
                  <Briefcase className="h-4 w-4 text-gold-deep" />
                  VIU 9 Trade (Wholesale B2B)
                </Link>
                <Link
                  href="/about"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm text-muted hover:text-ink"
                >
                  Our Story
                </Link>
                <Link
                  href="/help/returns"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm text-muted hover:text-ink"
                >
                  Returns &amp; Warranty
                </Link>
              </div>
            </div>
            <div className="border-t border-line p-4">
              <a
                href={buildWhatsAppUrl("Hello VIU 9! I need help choosing frames.")}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3 text-sm font-medium text-white"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp ({SITE_PHONE_DISPLAY})
              </a>
            </div>
          </aside>
        </div>
      ) : null}
    </header>
  );
}
