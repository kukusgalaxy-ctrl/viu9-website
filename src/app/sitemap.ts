import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalog";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://viu9.in";
  const staticRoutes = [
    "",
    "/eyeglasses",
    "/sunglasses",
    "/screen-glasses",
    "/kids",
    "/parts",
    "/drops",
    "/repair",
    "/face-shape",
    "/trade",
    "/trade/catalog",
    "/about",
    "/help/returns",
    "/help/warranty",
    "/help/shipping",
    "/help/faq",
    "/help/privacy",
    "/help/terms",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
  }));

  const productRoutes = getProducts().map((p) => ({
    url: `${base}/product/${p.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...productRoutes];
}
