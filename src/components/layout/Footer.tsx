import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Mail, MessageCircle, Phone } from "lucide-react";
import {
  buildWhatsAppUrl,
  SITE_EMAIL,
  SITE_PHONE_DISPLAY,
} from "@/lib/whatsapp";
import { assetPath } from "@/lib/format";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-ink text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-surface p-2">
                <Image
                  src={assetPath("/images/viu9-mark.png")}
                  alt="VIU 9 logo"
                  width={36}
                  height={30}
                  className="h-7 w-auto"
                />
              </div>
              <div>
                <p className="font-display text-xl tracking-[0.14em]">VIU 9</p>
                <p className="text-xs text-white/60">
                  Designer eyewear · Straight from the source
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              Built on decades of wholesale optical trade. Honest factory-to-face
              pricing, genuine spare parts, transparent Essilor/Zeiss/Hoya lenses,
              and a B2B trade portal empowering independent Indian optical shops.
            </p>
            <div className="mt-5 flex flex-col gap-2 text-xs text-white/80">
              <a
                href={buildWhatsAppUrl("Hello VIU 9! I'd like to connect.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-gold transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5 text-gold" />
                WhatsApp: {SITE_PHONE_DISPLAY}
              </a>
              <a
                href={`tel:${SITE_PHONE_DISPLAY.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2 hover:text-gold transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-gold" />
                Call: {SITE_PHONE_DISPLAY}
              </a>
              <a
                href={`mailto:${SITE_EMAIL}`}
                className="inline-flex items-center gap-2 hover:text-gold transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-gold" />
                {SITE_EMAIL}
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li><Link href="/eyeglasses" className="hover:text-white">Eyeglasses</Link></li>
              <li><Link href="/sunglasses" className="hover:text-white">Sunglasses</Link></li>
              <li><Link href="/screen-glasses" className="hover:text-white">Screen Glasses</Link></li>
              <li><Link href="/kids" className="hover:text-white">Kids Eyewear</Link></li>
              <li><Link href="/drops" className="hover:text-white">Weekly Drops</Link></li>
              <li><Link href="/parts" className="hover:text-white">Spare Parts &amp; Care</Link></li>
            </ul>
          </div>

          {/* Services & B2B */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold">
              Services &amp; Trade
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li><Link href="/face-shape" className="hover:text-white">Face-Shape Finder</Link></li>
              <li><Link href="/repair" className="hover:text-white">Repair by Post</Link></li>
              <li><Link href="/trade" className="hover:text-white">VIU 9 Trade (B2B)</Link></li>
              <li><Link href="/trade/catalog" className="hover:text-white">Wholesale Catalog</Link></li>
              <li><Link href="/about" className="hover:text-white">Our Wholesale Story</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold">
              Help
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li><Link href="/help/returns" className="hover:text-white">14-Day Returns</Link></li>
              <li><Link href="/help/warranty" className="hover:text-white">1-Year Warranty</Link></li>
              <li><Link href="/help/shipping" className="hover:text-white">Shipping, Payments &amp; COD</Link></li>
              <li><Link href="/help/faq" className="hover:text-white">Prescription FAQ</Link></li>
              <li><Link href="/help/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/help/terms" className="hover:text-white">Terms &amp; Conditions</Link></li>
              <li><Link href="/account" className="hover:text-white">Track Order</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-white/10 pt-6">
          <span className="text-[11px] uppercase tracking-widest text-white/50 mr-2">
            Accepted Payments
          </span>
          {["GPay", "PhonePe", "Paytm", "UPI", "Visa / Mastercard / RuPay", "COD"].map(
            (method) => (
              <span
                key={method}
                className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/80"
              >
                {method}
              </span>
            )
          )}
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 pb-8 lg:pr-44 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} VIU 9 Eyewear. All rights reserved.</p>
          <p>Demo storefront using sample catalogue data · Checkout routes directly via WhatsApp</p>
        </div>
      </div>
    </footer>
  );
}
