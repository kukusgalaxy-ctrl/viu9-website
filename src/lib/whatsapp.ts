import type { CartLine, Prescription } from "./types";
import { formatINR } from "./format";

export const SITE_PHONE_RAW = "8867732045";
export const SITE_PHONE_E164 = "918867732045";
export const SITE_PHONE_DISPLAY = "+91 88677 32045";
export const SITE_EMAIL = "kukusgalaxy@gmail.com";
export const BRAND_NAME = "VIU 9";

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_PHONE_E164}?text=${encodeURIComponent(message)}`;
}

export function buildQuickProductMessage(
  name: string,
  sku: string,
  color: string,
  price: number,
  isWholesale?: boolean
): string {
  return [
    `Hello VIU 9! I'd like to order:`,
    `• Product: ${name} (${sku})`,
    `• Colour: ${color}`,
    `• Price: ${formatINR(price)}${isWholesale ? " (Trade / Wholesale)" : ""}`,
    ``,
    `Please confirm availability and delivery timeline.`,
  ].join("\n");
}

function formatRx(rx?: Prescription | "upload-later" | "email-later"): string {
  if (!rx) return "Frame only";
  if (rx === "upload-later") return "Will send prescription photo on WhatsApp";
  if (rx === "email-later") return "Will email prescription later";
  const r = rx.right;
  const l = rx.left;
  return `OD(R): ${r.sph || "0.00"}/${r.cyl || "0.00"}×${r.axis || "0"} | OS(L): ${l.sph || "0.00"}/${l.cyl || "0.00"}×${l.axis || "0"} | PD: ${rx.pd || "—"}`;
}

export type PaymentMode =
  | "gpay"
  | "phonepe"
  | "paytm"
  | "upi"
  | "card"
  | "partial-prepaid"
  | "cod";

export const PAYMENT_LABELS: Record<PaymentMode, string> = {
  gpay: "Google Pay (GPay)",
  phonepe: "PhonePe",
  paytm: "Paytm",
  upi: "Other UPI App (BHIM / Cred / UPI ID)",
  card: "Credit / Debit Card (Visa, Mastercard, RuPay)",
  "partial-prepaid": "Partial Prepaid (₹199 UPI advance + balance on delivery)",
  cod: "Cash on Delivery (WhatsApp confirmation)",
};

export function buildCartCheckoutMessage(params: {
  lines: { line: CartLine; name: string; sku: string }[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  paymentMode: PaymentMode;
  customer: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  coupon?: string;
}): string {
  const { lines, subtotal, discount, shipping, total, paymentMode, customer, coupon } = params;
  const itemsText = lines
    .map(({ line, name, sku }, idx) => {
      const lensLine = line.lens
        ? `\n   Lens: ${line.lens.lensBrand} — ${line.lens.optionLabel} (${formatINR(line.lens.lensPrice)})\n   Rx: ${formatRx(line.lens.prescription)}`
        : "";
      return `${idx + 1}. ${name} (${sku}) | ${line.color} × ${line.qty} — ${formatINR((line.unitPrice + (line.lens?.lensPrice ?? 0)) * line.qty)}${lensLine}`;
    })
    .join("\n");

  const payLabel = PAYMENT_LABELS[paymentMode];

  return [
    `Hello VIU 9! New order request:`,
    ``,
    itemsText,
    ``,
    `Subtotal: ${formatINR(subtotal)}`,
    discount > 0 ? `Discount${coupon ? ` (${coupon})` : ""}: -${formatINR(discount)}` : null,
    `Shipping: ${shipping === 0 ? "FREE" : formatINR(shipping)}`,
    `Total: ${formatINR(total)}`,
    `Payment: ${payLabel}`,
    ``,
    `Delivery Details:`,
    `${customer.name} | ${customer.phone}`,
    `${[customer.address, customer.city, customer.state].filter((s) => s && s.trim()).join(", ")} - ${customer.pincode}`,
  ]
    .filter((l) => l !== null)
    .join("\n");
}

export function buildTradeOrderMessage(params: {
  shopName: string;
  gstin: string;
  city: string;
  rows: { name: string; sku: string; color: string; qty: number; unitPrice: number }[];
  total: number;
}): string {
  const items = params.rows
    .map(
      (r, i) =>
        `${i + 1}. ${r.name} (${r.sku}) — ${r.color} × ${r.qty} pcs @ ${formatINR(r.unitPrice)} = ${formatINR(r.qty * r.unitPrice)}`
    )
    .join("\n");
  return [
    `VIU 9 TRADE — Wholesale Order Request`,
    `Shop: ${params.shopName}`,
    `GSTIN: ${params.gstin || "Pending verification"}`,
    `City: ${params.city}`,
    ``,
    items,
    ``,
    `Estimated Subtotal (excl. GST): ${formatINR(params.total)}`,
    `Please confirm trade stock and dispatch schedule.`,
  ].join("\n");
}
