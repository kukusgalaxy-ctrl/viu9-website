import { getLensOptions, getProductBySlug } from "@/lib/catalog";
import type { z } from "zod";
import type { cartItemInputSchema, paymentModeSchema } from "./validation";

export type CartItemInput = z.infer<typeof cartItemInputSchema>;
export type PaymentModeInput = z.infer<typeof paymentModeSchema>;

export const PARTIAL_PREPAID_ADVANCE_INR = 199;
export const FREE_SHIPPING_THRESHOLD_INR = 799;
export const STANDARD_SHIPPING_INR = 79;

interface CouponRule {
  kind: "flat" | "percent";
  value: number;
  minOrder: number;
  maxDiscount: number;
}

const SERVER_COUPONS: Record<string, CouponRule> = {
  FIRST200: { kind: "flat", value: 200, minOrder: 999, maxDiscount: 200 },
  VIU10: { kind: "percent", value: 10, minOrder: 0, maxDiscount: 1000 },
  PARTS50: { kind: "flat", value: 50, minOrder: 299, maxDiscount: 50 },
};

export interface PricedLine {
  productId: string;
  productSlug: string;
  sku: string;
  productName: string;
  color: string;
  qty: number;
  unitPrice: number;
  lensOptionId?: string;
  lensBrand?: string;
  lensLabel?: string;
  lensPrice: number;
  lineTotal: number;
  moq?: number;
}

export interface PricingResult {
  ok: true;
  channel: "d2c" | "b2b";
  lines: PricedLine[];
  subtotal: number;
  discount: number;
  appliedCoupon?: string;
  shipping: number;
  gstIncluded: number;
  total: number;
  amountDueNow: number;
}

export interface PricingError {
  ok: false;
  error: string;
  code: "PRODUCT_NOT_FOUND" | "LENS_NOT_FOUND" | "MOQ_VIOLATION" | "INVALID_COUPON";
}

/**
 * Authoritative server-side pricing engine.
 * NEVER trusts prices, discounts, totals, or MOQs sent from the browser.
 */
export function calculateOrderPricing(params: {
  items: CartItemInput[];
  coupon?: string;
  channel: "d2c" | "b2b";
  paymentMode?: PaymentModeInput;
}): PricingResult | PricingError {
  const { items, coupon, channel, paymentMode } = params;
  const allLenses = new Map(getLensOptions().map((l) => [l.id, l]));

  const lines: PricedLine[] = [];
  let subtotal = 0;

  for (const item of items) {
    const product = getProductBySlug(item.productSlug);
    if (!product) {
      return {
        ok: false,
        code: "PRODUCT_NOT_FOUND",
        error: `Product not found: ${item.productSlug}`,
      };
    }

    if (channel === "b2b" && item.qty < product.wholesale.moq) {
      return {
        ok: false,
        code: "MOQ_VIOLATION",
        error: `Minimum order quantity (MOQ) for ${product.name} is ${product.wholesale.moq} pcs.`,
      };
    }

    const unitPrice = channel === "b2b" ? product.wholesale.price : product.price;
    let lensPrice = 0;
    let lensBrand: string | undefined;
    let lensLabel: string | undefined;

    if (channel === "d2c" && item.lensOptionId) {
      const lens = allLenses.get(item.lensOptionId);
      if (!lens) {
        return {
          ok: false,
          code: "LENS_NOT_FOUND",
          error: `Invalid lens option: ${item.lensOptionId}`,
        };
      }
      lensPrice = lens.price;
      lensBrand = lens.brand;
      lensLabel = lens.tier;
    }

    const lineTotal = (unitPrice + lensPrice) * item.qty;
    subtotal += lineTotal;

    lines.push({
      productId: product.id,
      productSlug: product.slug,
      sku: product.sku,
      productName: product.name,
      color: item.color,
      qty: item.qty,
      unitPrice,
      lensOptionId: channel === "d2c" ? item.lensOptionId : undefined,
      lensBrand,
      lensLabel,
      lensPrice,
      lineTotal,
      moq: channel === "b2b" ? product.wholesale.moq : undefined,
    });
  }

  let discount = 0;
  let appliedCoupon: string | undefined;
  const code = coupon?.trim().toUpperCase();

  if (code && channel === "d2c") {
    const rule = SERVER_COUPONS[code];
    if (!rule) {
      return {
        ok: false,
        code: "INVALID_COUPON",
        error: `Coupon code "${code}" is invalid or expired.`,
      };
    }
    if (subtotal >= rule.minOrder) {
      discount =
        rule.kind === "flat"
          ? rule.value
          : Math.min(rule.maxDiscount, Math.round((subtotal * rule.value) / 100));
      appliedCoupon = code;
    }
  }

  const shipping =
    channel === "b2b" || subtotal >= FREE_SHIPPING_THRESHOLD_INR
      ? 0
      : STANDARD_SHIPPING_INR;

  // D2C prices are GST-inclusive (12% eyewear slab); B2B shows 12% GST on top
  const taxableAfterDiscount = Math.max(0, subtotal - discount);
  const gstIncluded =
    channel === "b2b"
      ? Math.round(taxableAfterDiscount * 0.12)
      : Math.round(taxableAfterDiscount - taxableAfterDiscount / 1.12);

  const total =
    channel === "b2b"
      ? taxableAfterDiscount + gstIncluded + shipping
      : taxableAfterDiscount + shipping;

  let amountDueNow = total;
  if (paymentMode === "cod") {
    amountDueNow = 0;
  } else if (paymentMode === "partial-prepaid") {
    amountDueNow = Math.min(total, PARTIAL_PREPAID_ADVANCE_INR);
  }

  return {
    ok: true,
    channel,
    lines,
    subtotal,
    discount,
    appliedCoupon,
    shipping,
    gstIncluded,
    total,
    amountDueNow,
  };
}
