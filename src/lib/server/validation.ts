import { z } from "zod";

export const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
export const INDIAN_PINCODE_REGEX = /^\d{6}$/;
export const GSTIN_REGEX =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const paymentModeSchema = z.enum([
  "gpay",
  "phonepe",
  "paytm",
  "upi",
  "card",
  "partial-prepaid",
  "cod",
]);

export const rxEyeSchema = z.object({
  sph: z.coerce.number().min(-20, "SPH must be between -20 and +20").max(20),
  cyl: z.coerce.number().min(-6, "CYL must be between -6 and +6").max(6),
  axis: z.coerce
    .number()
    .int("AXIS must be a whole number")
    .min(0, "AXIS must be between 0 and 180")
    .max(180),
});

export const prescriptionSchema = z.object({
  right: rxEyeSchema,
  left: rxEyeSchema,
  pd: z.coerce.number().min(48, "PD must be 48–78 mm").max(78),
  patientName: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(300).optional(),
});

export const cartItemInputSchema = z.object({
  productSlug: z.string().trim().min(1).max(120),
  color: z.string().trim().min(1).max(80),
  qty: z.number().int().min(1).max(500),
  lensOptionId: z.string().trim().min(1).max(80).optional(),
  prescription: z
    .union([prescriptionSchema, z.literal("upload-later"), z.literal("email-later")])
    .optional(),
});

export const pricingPreviewSchema = z.object({
  items: z.array(cartItemInputSchema).min(1).max(50),
  coupon: z.string().trim().max(32).optional(),
  paymentMode: paymentModeSchema.optional(),
  channel: z.enum(["d2c", "b2b"]).default("d2c"),
});

export const checkoutCreateOrderSchema = z.object({
  items: z.array(cartItemInputSchema).min(1).max(50),
  coupon: z.string().trim().max(32).optional(),
  paymentMode: paymentModeSchema,
  customer: z.object({
    name: z.string().trim().min(2).max(100),
    phone: z.string().trim().regex(INDIAN_PHONE_REGEX, "Enter a valid 10-digit Indian mobile number"),
    address: z.string().trim().min(5).max(300),
    city: z.string().trim().min(2).max(80),
    state: z.string().trim().max(80).optional().default(""),
    pincode: z.string().trim().regex(INDIAN_PINCODE_REGEX, "Enter a valid 6-digit pincode"),
  }),
});

export const tradeApplySchema = z.object({
  shopName: z.string().trim().min(2).max(120),
  ownerName: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().regex(INDIAN_PHONE_REGEX, "Enter a valid 10-digit mobile number"),
  email: z.string().trim().email().optional(),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(GSTIN_REGEX, "Enter a valid 15-character Indian GSTIN"),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().max(80).optional(),
});

export const tradeBulkOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productSlug: z.string().trim().min(1),
        color: z.string().trim().min(1).default("Assorted"),
        qty: z.number().int().min(1).max(5000),
      })
    )
    .min(1)
    .max(100),
});

export const repairTicketSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(INDIAN_PHONE_REGEX, "Enter a valid 10-digit mobile number"),
  city: z.string().trim().max(80).optional(),
  issue: z.string().trim().min(3).max(120),
  notes: z.string().trim().max(1000).optional(),
  photoPaths: z.array(z.string().trim().max(300)).max(5).optional().default([]),
});

export const dropNotifySchema = z.object({
  dropId: z.string().trim().min(1).max(40),
  contact: z.string().trim().min(5).max(120),
  channel: z.enum(["whatsapp", "email"]),
});

export const rxUploadUrlSchema = z.object({
  fileName: z.string().trim().min(1).max(120),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "application/pdf"]),
  fileSizeBytes: z.number().int().min(1).max(5 * 1024 * 1024),
  purpose: z.enum(["prescription", "repair"]).default("prescription"),
});
