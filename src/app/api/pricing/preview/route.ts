import { NextRequest, NextResponse } from "next/server";
import { pricingPreviewSchema } from "@/lib/server/validation";
import { calculateOrderPricing } from "@/lib/server/pricing";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = pricingPreviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request payload", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // Block public B2B pricing previews unless verified server-side later
  if (parsed.data.channel === "b2b") {
    return NextResponse.json(
      { error: "Use /api/trade/bulk-order with a verified Trade session." },
      { status: 403 }
    );
  }

  const result = calculateOrderPricing({
    items: parsed.data.items,
    coupon: parsed.data.coupon,
    channel: "d2c",
    paymentMode: parsed.data.paymentMode,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, code: result.code },
      { status: 400 }
    );
  }

  return NextResponse.json(result);
}
