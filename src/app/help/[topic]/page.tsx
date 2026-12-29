import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl, SITE_PHONE_DISPLAY } from "@/lib/whatsapp";
import { Button } from "@/components/ui/Button";

const TOPICS: Record<
  string,
  { title: string; lead: string; bullets: string[] }
> = {
  returns: {
    title: "14-Day Easy Returns & Exchanges",
    lead: "Every VIU 9 frame comes with a straightforward 14-day return or exchange window from the date of delivery.",
    bullets: [
      "Unworn frames in original case & box qualify for full refund or instant exchange.",
      "Prescription lens error? Our optometrist team remakes your lenses completely free.",
      "Spare parts and hygiene items are eligible for replacement if damaged or wrong size arrived.",
    ],
  },
  warranty: {
    title: "1-Year Warranty & Lifetime Parts",
    lead: "We stand behind every weld, hinge, and lens coating.",
    bullets: [
      "1-year warranty covering manufacturing defects on frames and coated lenses.",
      "Branded lenses (Essilor Crizal, Zeiss, Hoya) carry official authenticity warranty cards.",
      "Free lifetime replacement nose pads and micro-screws for every VIU 9 frame owner.",
    ],
  },
  shipping: {
    title: "Shipping, Dispatch & COD",
    lead: "Because we hold wholesale stock directly, popular frames ship the very same day.",
    bullets: [
      "Free pan-India shipping on orders ₹799 and above (₹79 flat below ₹799).",
      "Typical delivery: 3–5 business days for metros & major towns, 4–7 days for remote pincodes.",
      "Partial Prepaid (₹199 advance), Full UPI, and Cash on Delivery supported.",
    ],
  },
  faq: {
    title: "Prescription & Lens FAQ",
    lead: "Plain-English answers with zero optometry jargon.",
    bullets: [
      "Don't have your prescription handy? Pick 'Send on WhatsApp' during lens selection and share a photo later.",
      "High or cylindrical power? We recommend 1.60 Crizal Rock or 1.67 Zeiss DuraVision for thin, crisp optics.",
      "Every Rx order is reviewed by a qualified optometrist before lenses are cut.",
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(TOPICS).map((topic) => ({ topic }));
}

export default async function HelpTopicPage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic } = await params;
  const info = TOPICS[topic];
  if (!info) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
      </Link>

      <div className="rounded-3xl border border-line bg-white p-7 sm:p-10 space-y-5">
        <h1 className="font-display text-3xl font-semibold text-ink">
          {info.title}
        </h1>
        <p className="text-base text-muted">{info.lead}</p>
        <ul className="space-y-3 border-t border-line pt-5 text-sm text-ink-soft list-disc pl-5">
          {info.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>

        <div className="pt-4">
          <a
            href={buildWhatsAppUrl(`Hello VIU 9! I have a question about ${info.title}.`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="primary" size="md">
              <MessageCircle className="h-4 w-4 text-gold" />
              Ask Support on WhatsApp ({SITE_PHONE_DISPLAY})
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}
