import React from "react";
import { MessageCircle } from "lucide-react";
import { getDrops, getProductsBySlugs } from "@/lib/catalog";
import { DropCountdown } from "@/components/home/DropCountdown";
import { ProductCard } from "@/components/product/ProductCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const metadata = {
  title: "Weekly Limited Drops",
  description:
    "Small-batch designer eyewear capsules pulled directly from master wholesale lines.",
};

export default function DropsPage() {
  const drops = getDrops();
  const live = drops.find((d) => d.status === "live");
  const upcoming = drops.filter((d) => d.status === "upcoming");
  const archive = drops.filter((d) => d.status === "archive");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-14">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-deep">
          Limited Runs
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
          Weekly Drops — small batches, never overproduced
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Instead of flooding warehouses with boring stock, we release 100–120
          pieces of a curated finish every week at direct wholesale pricing.
        </p>
      </div>

      {live ? (
        <section className="space-y-6">
          <DropCountdown
            targetIso={live.endsAt}
            code={live.code}
            title={live.title}
            claimed={live.claimed}
            batchSize={live.batchSize}
          />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {getProductsBySlugs(live.productSlugs).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}

      {upcoming.map((drop) => (
        <section
          key={drop.id}
          className="rounded-3xl border border-line bg-white p-7 sm:p-9 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge tone="gold">{drop.code} · Dropping Next</Badge>
              <h2 className="mt-2 font-display text-2xl font-semibold text-ink">
                {drop.title}
              </h2>
              <p className="mt-1 max-w-xl text-sm text-muted">{drop.subtitle}</p>
            </div>
            <a
              href={buildWhatsAppUrl(
                `Hello VIU 9! Please notify me on WhatsApp when ${drop.code} (${drop.title}) goes live.`
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="primary" size="md">
                <MessageCircle className="h-4 w-4 text-gold" />
                Notify Me on WhatsApp
              </Button>
            </a>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {getProductsBySlugs(drop.productSlugs).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ))}

      {archive.map((drop) => (
        <section key={drop.id} className="space-y-4 opacity-85">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="neutral">{drop.code} · Sold Out Archive</Badge>
            <h2 className="font-display text-xl font-semibold text-ink">
              {drop.title}
            </h2>
          </div>
          <p className="text-sm text-muted max-w-2xl">{drop.subtitle}</p>
        </section>
      ))}
    </div>
  );
}
