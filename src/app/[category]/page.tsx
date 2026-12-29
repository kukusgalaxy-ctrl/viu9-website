import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCategoryMeta } from "@/lib/catalog";
import { FilterCatalogClient } from "@/components/filters/FilterCatalogClient";
import type { Category } from "@/lib/types";

const ALLOWED: Category[] = ["eyeglasses", "sunglasses", "screen-glasses", "kids"];

export function generateStaticParams() {
  return ALLOWED.map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  if (!ALLOWED.includes(category as Category)) return {};
  const meta = getCategoryMeta(category as Category);
  return {
    title: meta.eyebrow,
    description: meta.subtitle,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  if (!ALLOWED.includes(category as Category)) {
    notFound();
  }
  const meta = getCategoryMeta(category as Category);

  return (
    <div>
      <section className="border-b border-line bg-surface-warm/60">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-deep">
            {meta.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
            {meta.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
            {meta.subtitle}
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-muted">
            Loading catalog...
          </div>
        }
      >
        <FilterCatalogClient category={category as Category} />
      </Suspense>
    </div>
  );
}
