import React from "react";
import { notFound } from "next/navigation";
import {
  getProductBySlug,
  getProducts,
  getProductsBySlugs,
  getSimilarProducts,
} from "@/lib/catalog";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return {};
  return {
    title: `${product.name} — ₹${product.price}`,
    description: product.description,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const compatibleParts = product.compatibleParts
    ? getProductsBySlugs(product.compatibleParts)
    : [];
  const similar = getSimilarProducts(product, 4);

  return (
    <ProductDetailClient
      product={product}
      compatibleParts={compatibleParts}
      similar={similar}
    />
  );
}
