"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function WhatsAppFab() {
  const pathname = usePathname();
  // Hide on the Trade Bulk Order sheet where a sticky checkout bar already includes WhatsApp
  if (pathname === "/trade/catalog") return null;

  return (
    <a
      href={buildWhatsAppUrl("Hello VIU 9! I'd like help with eyewear / spare parts / wholesale orders.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order on WhatsApp"
      className="fixed bottom-20 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-xs font-semibold text-white shadow-xl border border-gold/40 hover:bg-ink-soft transition-all hover:scale-105 lg:bottom-6 lg:right-6"
    >
      <MessageCircle className="h-4 w-4 text-gold" />
      <span className="hidden sm:inline">WhatsApp Order</span>
    </a>
  );
}
