import { NextRequest, NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/server/razorpay";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * Razorpay Webhook Handler (server-to-server payment confirmation).
 * NEVER mark orders paid from client-side callbacks alone.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Webhook secret is not configured." },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature");
  if (!verifyRazorpayWebhookSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const payload = JSON.parse(rawBody) as {
    event: string;
    payload?: {
      payment?: {
        entity?: { id?: string; order_id?: string; amount?: number };
      };
    };
  };

  const eventId = req.headers.get("x-razorpay-event-id");
  const db = getSupabaseAdmin();
  if (db && eventId) {
    // Idempotency guard: ignore already-processed webhook events
    const { data: existing } = await db
      .from("webhook_events")
      .select("event_id")
      .eq("event_id", eventId)
      .maybeSingle();
    if (existing) {
      return NextResponse.json({ ok: true, duplicate: true });
    }
    await db.from("webhook_events").insert({
      event_id: eventId,
      provider: "razorpay",
      event_type: payload.event,
    });
  }

  if (payload.event === "payment.captured" && db) {
    const payment = payload.payload?.payment?.entity;
    const rzOrderId = payment?.order_id;
    const rzPaymentId = payment?.id;
    const paidInr = Math.round((payment?.amount ?? 0) / 100);

    if (rzOrderId) {
      const { data: order } = await db
        .from("orders")
        .select("id, total_inr")
        .eq("razorpay_order_id", rzOrderId)
        .maybeSingle();

      if (order) {
        const isFull = paidInr >= order.total_inr;
        await db
          .from("orders")
          .update({
            payment_status: isFull ? "paid" : "partial_paid",
            status: "confirmed",
            razorpay_payment_id: rzPaymentId ?? null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", order.id);

        // Decrement stock atomically per variant where mapped
        const { data: items } = await db
          .from("order_items")
          .select("variant_id, qty")
          .eq("order_id", order.id);

        for (const item of items ?? []) {
          if (item.variant_id) {
            await db.rpc("decrement_variant_stock", {
              p_variant_id: item.variant_id,
              p_qty: item.qty,
            });
          }
        }
      }
    }
  }

  return NextResponse.json({ ok: true });
}
