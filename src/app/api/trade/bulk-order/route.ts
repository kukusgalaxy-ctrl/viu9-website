import { NextRequest, NextResponse } from "next/server";
import { tradeBulkOrderSchema } from "@/lib/server/validation";
import { calculateOrderPricing } from "@/lib/server/pricing";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * B2B Wholesale Bulk Order Endpoint.
 * Requires a Bearer session belonging to an APPROVED `trade_accounts` row.
 */
export async function POST(req: NextRequest) {
  const db = getSupabaseAdmin();
  const auth = req.headers.get("authorization");
  if (!db || !auth?.startsWith("Bearer ")) {
    return NextResponse.json(
      { error: "Approved VIU 9 Trade authentication required." },
      { status: 401 }
    );
  }

  const token = auth.slice(7).trim();
  const { data: userData, error: userErr } = await db.auth.getUser(token);
  if (userErr || !userData.user) {
    return NextResponse.json({ error: "Invalid session." }, { status: 401 });
  }

  const { data: trade } = await db
    .from("trade_accounts")
    .select("id, status, shop_name, phone")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (!trade || trade.status !== "approved") {
    return NextResponse.json(
      { error: "Your trade account is pending GSTIN verification." },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = tradeBulkOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid bulk order sheet.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const pricing = calculateOrderPricing({
    items: parsed.data.items,
    channel: "b2b",
  });

  if (!pricing.ok) {
    return NextResponse.json(
      { error: pricing.error, code: pricing.code },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true, tradeAccountId: trade.id, pricing });
}
