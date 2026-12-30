# VIU 9 — Backend Setup & Go-Live Guide

The backend foundation is built directly into this repository using **Next.js App Router API routes**, **Supabase (PostgreSQL + Auth + Private Storage)**, **Zod validation**, and **Razorpay HMAC-verified webhooks**.

The repo runs in **dual mode**:
- **Dynamic Full-Stack Mode (default / Vercel):** Serves all storefront pages **plus** all `/api/*` endpoints.
- **Static Export Mode (GitHub Pages):** `.github/workflows/deploy-pages.yml` sets `STATIC_EXPORT=true` and excludes `/api` during the ephemeral CI build so the live demo site keeps deploying green.

---

## 1. Set Up Supabase (Database + Auth + Storage)
1. Create a free project at https://supabase.com.
2. Open **SQL Editor → New Query** and run:
   - [`supabase/migrations/0001_viu9_schema.sql`](supabase/migrations/0001_viu9_schema.sql) *(creates all tables, RLS policies, atomic stock RPC, `product-media` public bucket, and `customer-uploads` private bucket)*.
   - [`supabase/seed.sql`](supabase/seed.sql) *(seeds coupons, weekly drops, and lens brands)*.
3. Copy **Project URL**, **Anon Key**, and **Service Role Key** from **Project Settings → API** into `.env.local` (see [`.env.example`](.env.example)).
4. Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser or commit `.env.local`.

## 2. Configure Razorpay (GPay, PhonePe, Paytm, UPI, Card, Partial-Prepaid COD)
1. Create an account at https://razorpay.com and complete KYC.
2. Start in **Test Mode** and add `NEXT_PUBLIC_RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` to `.env.local` / Vercel.
3. In **Settings → Webhooks**, create a webhook pointing to:
   ```
   https://YOUR_DOMAIN/api/webhooks/razorpay
   ```
   Subscribe to `payment.captured`, set a strong secret, and store it as `RAZORPAY_WEBHOOK_SECRET`.

## 3. Deploy Full-Stack on Vercel (Recommended)
1. Import `kukusgalaxy-ctrl/viu9-website` into https://vercel.com.
2. Add all keys from `.env.example` into **Vercel → Settings → Environment Variables**.
3. **Do NOT set `STATIC_EXPORT=true`** on Vercel — Vercel automatically runs `/api/*` as serverless functions and applies the HTTP security headers from [`vercel.json`](vercel.json).
4. Once live on Vercel (e.g. `viu9.in`), switch `kukusgalaxy-ctrl/viu9-website` back to **Private** on GitHub so internal source files remain private.

## 4. Available API Routes
| Method | Endpoint | Security / Purpose |
|---|---|---|
| `GET` | `/api/health` | Service status & configured integration flags (never leaks secrets) |
| `GET` | `/api/products` | Live filtered catalog; **strips `wholesale` prices** unless caller is an approved Trade dealer/admin |
| `POST` | `/api/pricing/preview` | Authoritative server-side subtotal, coupon, GST, shipping & ₹199 partial-prepaid calculation |
| `POST` | `/api/checkout/create-order` | Zod validation, server pricing, saves order + items snapshot, creates Razorpay order |
| `POST` | `/api/webhooks/razorpay` | HMAC-SHA256 `timingSafeEqual` verification, idempotency guard, atomic stock decrement |
| `POST` | `/api/trade/apply` | Strict 15-char Indian GSTIN regex check; inserts `pending` trade application |
| `POST` | `/api/trade/bulk-order` | Requires approved Trade Bearer session (`401`/`403` otherwise) + enforces per-SKU MOQ |
| `POST` | `/api/prescriptions/upload-url` | Generates randomized signed upload URL in **private** `customer-uploads` bucket (JPG/PNG/WebP/PDF ≤ 5 MB) |
| `POST` | `/api/repair` | Validates & creates tracked repair ticket (`REP-XXXXXX`) |
| `POST` | `/api/drops/notify` | Saves WhatsApp/email waitlist signup for upcoming drops |
