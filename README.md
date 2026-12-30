# VIU 9 — Optical Eyewear Storefront & B2B Trade Portal

Modern, mobile-first Next.js 15 storefront for **VIU 9** — designer eyewear at wholesale-direct prices, genuine spare parts, weekly limited drops, repair-by-post, face-shape finder, and B2B wholesale trade portal.

## Live Site
- **Production (GitHub Pages):** https://kukusgalaxy-ctrl.github.io/viu9-website/

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build

```bash
npm run build
npm run start
```

> **Note:** On Node `v20.18.x`, `magic-string` is pinned to `0.30.17` via `package.json` `overrides` for Tailwind CSS v4 compatibility.

## Contact & WhatsApp Integration
- **Mobile / WhatsApp:** `+91 88677 32045`
- **Email:** `kukusgalaxy@gmail.com`

## Key Routes
- `/` — Homepage (hero, category strip, Drop 09 countdown, spare parts USP, 9 differentiators, B2B CTA)
- `/eyeglasses`, `/sunglasses`, `/screen-glasses`, `/kids` — URL-synced filtered catalog
- `/product/[slug]` — Dimensions diagram, spare parts cross-sell, 4-step Lens Configurator
- `/parts` — Wholesale spare parts & care store
- `/drops` — Weekly limited batches
- `/repair` — Repair-by-post request flow
- `/face-shape` — Face-shape quiz + local camera frame overlay
- `/trade`, `/trade/catalog` — B2B wholesale trade portal with MOQ validation
- `/cart`, `/checkout`, `/account`, `/about`, `/help/[topic]`

## Security
See [SECURITY.md](SECURITY.md) for vulnerability reporting and current security posture.
Production HTTP security headers (`HSTS`, `CSP`, `X-Frame-Options`, `Permissions-Policy`, etc.) are configured in [vercel.json](vercel.json).

## Accepted Payment Methods (Checkout Flow)
Google Pay (GPay), PhonePe, Paytm, other UPI apps, Credit / Debit Card (Visa, Mastercard, RuPay), Partial Prepaid (₹199 advance), and Cash on Delivery (COD). No raw card numbers or UPI PINs are collected directly on the site.
