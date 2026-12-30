import { NextRequest, NextResponse } from "next/server";
import { getProducts } from "@/lib/catalog";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { Category, FaceShape, FrameShape, Material } from "@/lib/types";

/**
 * Checks whether the Bearer token belongs to an APPROVED B2B trade account or admin.
 * Retail buyers and unauthenticated callers never receive wholesale margins.
 */
async function isAuthorizedForTrade(req: NextRequest): Promise<boolean> {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return false;
  const token = auth.slice(7).trim();
  const db = getSupabaseAdmin();
  if (!db || !token) return false;

  const { data: userData, error } = await db.auth.getUser(token);
  if (error || !userData.user) return false;

  const { data: profile } = await db
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .maybeSingle();
  if (profile?.role === "admin") return true;

  const { data: trade } = await db
    .from("trade_accounts")
    .select("status")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  return trade?.status === "approved";
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const includeWholesale = await isAuthorizedForTrade(req);

  const products = getProducts({
    category: (searchParams.get("category") as Category) || undefined,
    shape: searchParams.get("shape")
      ? [searchParams.get("shape") as FrameShape]
      : undefined,
    face: searchParams.get("face")
      ? [searchParams.get("face") as FaceShape]
      : undefined,
    material: searchParams.get("material")
      ? [searchParams.get("material") as Material]
      : undefined,
    shipsToday: searchParams.get("ships") === "1" ? true : undefined,
    query: searchParams.get("q") || undefined,
    sort: (searchParams.get("sort") as "featured" | "price-asc" | "price-desc" | "rating" | "newest") || undefined,
  });

  // Strip protected wholesale margins for non-approved callers
  const sanitized = products.map((p) => {
    if (includeWholesale) return p;
    const { wholesale: _hidden, ...publicProduct } = p;
    void _hidden;
    return publicProduct;
  });

  return NextResponse.json({
    count: sanitized.length,
    tradeAuthorized: includeWholesale,
    products: sanitized,
  });
}
