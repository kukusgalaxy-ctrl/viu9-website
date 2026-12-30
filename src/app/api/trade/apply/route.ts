import { NextRequest, NextResponse } from "next/server";
import { tradeApplySchema } from "@/lib/server/validation";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = tradeApplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide valid shop details and a 15-character GSTIN.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const db = getSupabaseAdmin();
  if (!db) {
    return NextResponse.json(
      {
        ok: true,
        persisted: false,
        status: "pending",
        message: "Database not yet connected — application validated successfully.",
      },
      { status: 202 }
    );
  }

  const { data, error } = await db
    .from("trade_accounts")
    .insert({
      shop_name: parsed.data.shopName,
      owner_name: parsed.data.ownerName ?? null,
      phone: parsed.data.phone,
      email: parsed.data.email ?? null,
      gstin: parsed.data.gstin,
      city: parsed.data.city,
      state: parsed.data.state ?? null,
      status: "pending", // Always requires admin approval — never auto-approved!
    })
    .select("id, status, gstin")
    .single();

  if (error) {
    const duplicate = error.code === "23505";
    return NextResponse.json(
      {
        error: duplicate
          ? "An application with this GSTIN already exists."
          : "Could not submit trade application.",
      },
      { status: duplicate ? 409 : 500 }
    );
  }

  return NextResponse.json({ ok: true, application: data }, { status: 201 });
}
