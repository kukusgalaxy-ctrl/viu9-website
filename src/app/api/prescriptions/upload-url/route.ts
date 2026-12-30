import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { rxUploadUrlSchema } from "@/lib/server/validation";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const EXT_MAP: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

/**
 * Generates a short-lived signed upload URL inside the PRIVATE `customer-uploads` bucket.
 * File names are randomized to prevent path traversal or enumeration.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = rxUploadUrlSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Only JPG, PNG, WebP, or PDF files up to 5 MB are allowed.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const ext = EXT_MAP[parsed.data.mimeType];
  const objectPath = `${parsed.data.purpose}/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`;

  const db = getSupabaseAdmin();
  if (!db) {
    return NextResponse.json(
      { error: "Storage backend not configured yet." },
      { status: 503 }
    );
  }

  const { data, error } = await db.storage
    .from("customer-uploads")
    .createSignedUploadUrl(objectPath);

  if (error || !data) {
    return NextResponse.json(
      { error: "Could not create upload URL." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    objectPath,
    signedUrl: data.signedUrl,
    token: data.token,
  });
}
