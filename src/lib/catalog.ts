import { PRODUCTS } from "./data/products";
import { LENS_OPTIONS, LENS_TYPES } from "./data/lenses";
import { DROPS } from "./data/drops";
import type {
  Category,
  Drop,
  FaceShape,
  LensOption,
  Product,
  ProductFilter,
  SampleOrder,
} from "./types";

/**
 * Single data-access interface for the entire storefront.
 * Pages & components only call these helpers — never import data/* directly.
 * To connect Shopify Storefront API later, swap the bodies here.
 */

export function getProducts(filter: ProductFilter = {}): Product[] {
  let list = [...PRODUCTS];

  if (filter.category) {
    list = list.filter((p) => p.category === filter.category);
  }
  if (filter.shape?.length) {
    list = list.filter((p) => filter.shape!.includes(p.shape));
  }
  if (filter.face?.length) {
    list = list.filter((p) => filter.face!.some((f) => p.suits.includes(f)));
  }
  if (filter.material?.length) {
    list = list.filter((p) => filter.material!.includes(p.material));
  }
  if (filter.gender?.length) {
    list = list.filter((p) => filter.gender!.includes(p.gender));
  }
  if (filter.size?.length) {
    list = list.filter((p) => filter.size!.includes(p.size.label));
  }
  if (filter.color?.length) {
    const lowers = filter.color.map((c) => c.toLowerCase());
    list = list.filter((p) =>
      p.colors.some((col) => lowers.some((q) => col.name.toLowerCase().includes(q)))
    );
  }
  if (typeof filter.minPrice === "number") {
    list = list.filter((p) => p.price >= filter.minPrice!);
  }
  if (typeof filter.maxPrice === "number") {
    list = list.filter((p) => p.price <= filter.maxPrice!);
  }
  if (filter.shipsToday) {
    list = list.filter((p) => p.shipsToday);
  }
  if (filter.query?.trim()) {
    const q = filter.query.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.shape.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q)
    );
  }

  switch (filter.sort) {
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      break;
    case "newest":
      list.sort((a, b) => (b.dropId ?? "").localeCompare(a.dropId ?? ""));
      break;
    default:
      list.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }

  return list;
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductsBySlugs(slugs: string[]): Product[] {
  const map = new Map(PRODUCTS.map((p) => [p.slug, p]));
  return slugs.map((s) => map.get(s)).filter((p): p is Product => Boolean(p));
}

export function getEyewearProducts(): Product[] {
  return PRODUCTS.filter((p) => p.category !== "parts");
}

export function getPartsProducts(): Product[] {
  return PRODUCTS.filter((p) => p.category === "parts");
}

export function getBestsellers(limit = 4): Product[] {
  return PRODUCTS.filter((p) => p.bestseller && p.category !== "parts").slice(0, limit);
}

export function getSimilarProducts(product: Product, limit = 4): Product[] {
  return PRODUCTS.filter(
    (p) =>
      p.slug !== product.slug &&
      p.category === product.category
  ).slice(0, limit);
}

export function getRecommendationsForFace(face: FaceShape, limit = 4): Product[] {
  return PRODUCTS.filter(
    (p) => p.category !== "parts" && p.suits.includes(face)
  ).slice(0, limit);
}

export function getLensOptions(type?: LensOption["type"]): LensOption[] {
  if (!type) return LENS_OPTIONS;
  return LENS_OPTIONS.filter((l) => l.type === type);
}

export function getLensTypes() {
  return LENS_TYPES;
}

export function getDrops(): Drop[] {
  return DROPS;
}

export function getLiveDrop(): Drop | undefined {
  return DROPS.find((d) => d.status === "live");
}

export function getCategoryMeta(category: Category) {
  const meta: Record<
    Category,
    { title: string; subtitle: string; eyebrow: string }
  > = {
    eyeglasses: {
      eyebrow: "Eyeglasses",
      title: "Designer frames at wholesale-direct prices",
      subtitle:
        "Precision-checked titanium, acetate, and TR90 frames — pair with transparent Essilor, Zeiss, or Hoya lenses.",
    },
    sunglasses: {
      eyebrow: "Sunglasses",
      title: "Polarized UV400 protection without showroom markups",
      subtitle:
        "Highway-ready TAC polarized optics inside durable acetate and brushed gold wire frames.",
    },
    "screen-glasses": {
      eyebrow: "Screen Glasses",
      title: "Blue-cut comfort, ready to ship today",
      subtitle:
        "Zero-power anti-glare protection with zero yellow tint — engineered for 10-hour laptop days.",
    },
    kids: {
      eyebrow: "Kids Eyewear",
      title: "Playground-tough, featherlight frames",
      subtitle:
        "Flexible 180° TR90 hinges and soft strap-ready ear tips designed for growing faces.",
    },
    parts: {
      eyebrow: "Parts & Care",
      title: "Fix your specs for less than a cup of coffee",
      subtitle:
        "Nose pads, replacement temples, micro-screws, hinges, cases, and cleaning kits straight from our wholesale bins.",
    },
  };
  return meta[category];
}

export const SAMPLE_ORDERS: SampleOrder[] = [
  {
    id: "V9-2026-4812",
    date: "14 Dec 2026",
    status: "Delivered",
    trackingId: "SR9928410IN",
    items: [
      {
        name: "Aurum Round",
        color: "Champagne Gold",
        lens: "Essilor Crizal Rock 1.60",
        price: 2898,
        qty: 1,
      },
      {
        name: "Air-Cushion Silicone Nose Pads",
        color: "Clear Soft",
        price: 79,
        qty: 1,
      },
    ],
    total: 2977,
  },
  {
    id: "V9-2026-4905",
    date: "27 Dec 2026",
    status: "In Quality Check",
    trackingId: "SR9941204IN",
    items: [
      {
        name: "Solis Wayfarer",
        color: "Amber Tortoise / G-15 Green",
        price: 1299,
        qty: 1,
      },
    ],
    total: 1299,
  },
];
