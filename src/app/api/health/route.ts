import { NextResponse } from "next/server";
import { isSupabaseAdminConfigured } from "@/lib/supabase/admin";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "viu9-backend-api",
    timestamp: new Date().toISOString(),
    integrations: {
      supabase: isSupabaseAdminConfigured(),
      razorpay: Boolean(
        process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID &&
          process.env.RAZORPAY_KEY_SECRET
      ),
      shiprocket: Boolean(
        process.env.SHIPROCKET_EMAIL && process.env.SHIPROCKET_PASSWORD
      ),
      whatsapp: Boolean(
        process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
      ),
    },
  });
}
