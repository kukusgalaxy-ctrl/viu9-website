import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { checkoutCreateOrderSchema } from "@/lib/server/validation";
import { calculateOrderPricing } from "@/lib/server/pricing";
import { createRazorpayOrder } from "@/lib/server/razorpay";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

function makeOrderNumber(): string {
  const yr = new Date().getFullYear();
  const code = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `V9-${yr}-${code}`;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = checkoutCreateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your delivery details.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const pricing = calculateOrderPricing({
    items: parsed.data.items,
    coupon: parsed.data.coupon,
    channel: "d2c",
    paymentMode: parsed.data.paymentMode,
  });

  if (!pricing.ok) {
    return NextResponse.json(
      { error: pricing.error, code: pricing.code },
      { status: 400 }
    );
  }

  const orderNumber = makeOrderNumber();
  const needsOnlinePayment = pricing.amountDueNow > 0;

  let razorpayOrder: { id: string; amount: number; currency: string } | null = null;
  if (
    needsOnlinePayment &&
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID &&
    process.env.RAZORPAY_KEY_SECRET
  ) {
    razorpayOrder = await createRazorpayOrder({
      amountInr: pricing.amountDueNow,
      receipt: orderNumber,
      notes: {
        paymentMode: parsed.data.paymentMode,
        customerPhone: parsed.data.customer.phone,
      },
    });
  }

  const db = getSupabaseAdmin();
  if (db) {
    const { data: orderRow, error: orderErr } = await db
      .from("orders")
      .insert({
        order_number: orderNumber,
        channel: "d2c",
        status: needsOnlinePayment ? "pending_payment" : "confirmed",
        payment_mode: parsed.data.paymentMode,
        payment_status: "unpaid",
        amount_due_now_inr: pricing.amountDueNow,
        subtotal_inr: pricing.subtotal,
        discount_inr: pricing.discount,
        shipping_inr: pricing.shipping,
        gst_inr: pricing.gstIncluded,
        total_inr: pricing.total,
        coupon_code: pricing.appliedCoupon ?? null,
        customer_name: parsed.data.customer.name,
        customer_phone: parsed.data.customer.phone,
        shipping_address: parsed.data.customer,
        razorpay_order_id: razorpayOrder?.id ?? null,
      })
      .select("id")
      .single();

    if (orderErr || !orderRow) {
      return NextResponse.json(
        { error: "Could not save order. Please try again." },
        { status: 500 }
      );
    }

    await db.from("order_items").insert(
      pricing.lines.map((line, i) => ({
        order_id: orderRow.id,
        product_id: line.productId,
        sku: line.sku,
        product_name: line.productName,
        color_name: line.color,
        qty: line.qty,
        unit_price_inr: line.unitPrice,
        lens_option_id: line.lensOptionId ?? null,
        lens_brand: line.lensBrand ?? null,
        lens_price_inr: line.lensPrice,
        rx_snapshot: parsed.data.items[i]?.prescription ?? null,
        line_total_inr: line.lineTotal,
      }))
    );
  }

  return NextResponse.json(
    {
      orderNumber,
      persisted: Boolean(db),
      pricing,
      razorpayOrder,
      razorpayKeyId: razorpayOrder ? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID : null,
    },
    { status: 201 }
  );
}
