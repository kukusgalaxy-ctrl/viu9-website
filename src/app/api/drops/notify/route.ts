import { NextRequest, NextResponse } from "next/server";
import { dropNotifySchema } from "@/lib/server/validation";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = dropNotifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid waitlist signup.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const db = getSupabaseAdmin();
  if (db) {
    const { error } = await db
      .from("drop_waitlist")
      .upsert(
        {
          drop_id: parsed.data.dropId,
          contact: parsed.data.contact,
          channel: parsed.data.channel,
        },
        { onConflict: "drop_id,contact" }
      );
    if (error) {
      return NextResponse.json(
        { error: "Could not save drop notification signup." },
        { status: 500 }
      );
    }
  }

  return NextResponse.json(
    { ok: true, persisted: Boolean(db) },
    { status: 201 }
  );
}
