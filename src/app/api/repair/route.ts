import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { repairTicketSchema } from "@/lib/server/validation";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = repairTicketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your repair request fields.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const ticketCode = `REP-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const db = getSupabaseAdmin();

  if (db) {
    const { error } = await db.from("repair_tickets").insert({
      ticket_code: ticketCode,
      customer_name: parsed.data.name,
      phone: parsed.data.phone,
      city: parsed.data.city ?? null,
      issue: parsed.data.issue,
      notes: parsed.data.notes ?? null,
      photo_paths: parsed.data.photoPaths,
      status: "requested",
    });
    if (error) {
      return NextResponse.json(
        { error: "Could not save repair ticket." },
        { status: 500 }
      );
    }
  }

  return NextResponse.json(
    { ok: true, ticketCode, persisted: Boolean(db) },
    { status: 201 }
  );
}
