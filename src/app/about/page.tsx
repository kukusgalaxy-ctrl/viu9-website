import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { assetPath } from "@/lib/format";

export const metadata = {
  title: "Our Story",
  description:
    "How a family optical wholesale business became VIU 9 — serving customers directly and empowering independent opticians.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-10">
      <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
        <div className="rounded-3xl border border-line bg-white p-6 shrink-0">
          <Image
            src={assetPath("/images/viu9-logo.png")}
            alt="VIU 9 logo"
            width={140}
            height={165}
            className="h-32 w-auto object-contain"
          />
        </div>
        <div>
          <Badge tone="gold">Family Wholesale Roots</Badge>
          <h1 className="mt-3 font-display text-3xl font-semibold text-ink sm:text-4xl">
            From a wholesale optical counter to VIU 9.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted">
            My father has spent years running an optical wholesale business —
            stocking frames, sunglasses, cases, nose pads, hinges, screws, and
            every tiny component an optician needs. As massive retail chains
            expanded, small wholesalers and independent shops were pushed aside.
          </p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-3xl border border-line bg-white p-6 space-y-2">
          <h2 className="font-display text-xl font-semibold text-ink">
            Engine 1: Direct to You
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Instead of paying mall rent and celebrity endorsement fees, VIU 9
            brings our wholesale frames directly to your door — paired with
            transparent lens brands (Essilor Crizal, Zeiss, Hoya) and spare parts
            starting at ₹49.
          </p>
        </div>
        <div className="rounded-3xl border border-line bg-white p-6 space-y-2">
          <h2 className="font-display text-xl font-semibold text-ink">
            Engine 2: VIU 9 Trade (B2B)
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Big chains compete with local optical stores. We supply them. Any
            optical shop across India can order frames, sunglasses, and loose
            spare parts at transparent trade pricing with low MOQs.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/eyeglasses">
          <Button variant="primary" size="lg">
            Shop Frames <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <a
          href={buildWhatsAppUrl("Hello VIU 9! I'd like to connect with the founders.")}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Button variant="outline" size="lg">
            <MessageCircle className="h-4 w-4 text-gold-deep" />
            Say Hello on WhatsApp
          </Button>
        </a>
      </div>
    </div>
  );
}
