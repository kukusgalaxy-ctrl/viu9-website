# VIU 9: Frontend Implementation Plan

## Goal
Build the **VIU 9 storefront frontend** in `c:\optic website work`, based on Part C of the [Master Plan](file:///C:/Users/User/.gemini/antigravity/brain/d37be306-1b65-4284-bfaf-5834a7edcc3a/VIU9_Master_Plan.md). It will be a fast, mobile-first eyewear store with Lenskart-level browsing, plus the VIU 9 extras: a parts store, weekly drops, repair by post, a WhatsApp ordering button, face-shape filtering, and a **trade (B2B) portal**.

The first version runs on **sample product data** (no backend). The data layer is designed so it can later be connected to **Shopify** (product data, cart, checkout) without rewriting the UI.

---

## User Review Required

> [!IMPORTANT]
> **Approach: a custom Next.js storefront.** This is different from the "Shopify theme first" advice in the business plan. It takes more effort, but you can build it here, own the design completely, and later connect it to Shopify, which still handles payments, stock, and orders. If you'd rather launch quickly on a plain Shopify theme, say so and I'll write a theme-customisation plan instead.

> [!WARNING]
> **Out of scope for this first version:**
> - Real payments
> - Real login
> - Real stock levels
> - Real AR try-on
>
> In this version, checkout stops at an order summary (or "Place order on WhatsApp"), and try-on is a simple camera overlay preview. These get replaced with real versions in later milestones.

## Open Questions

> [!IMPORTANT]
> 1. **Logo:** please put the VIU 9 logo (preferably SVG, or a PNG with a transparent background) in `c:\optic website work`. I'll take the brand colours from it. Until then I'll use a temporary palette (deep ink `#111827`, accent `#F97316` orange, neutral greys), which is easy to swap later.
> 2. **Languages:** English only for the first version, with Hindi added in milestone 4? Or do you need a regional language too?
> 3. **WhatsApp number** for the "Order on WhatsApp" buttons (a placeholder is fine for now).
> 4. **Product photos:** do you have any yet? If not, I'll use placeholder frame images.

---

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router) + React 19 + TypeScript** | Pages can be built on the server ahead of time, which is fast and helps Google rank them. It's the same family of tools Lenskart uses. |
| Styling | **Tailwind CSS v4** + CSS variables for brand colours | Quick to build with, and the whole colour scheme changes in one place |
| UI building blocks | Radix UI (drawers, dialogs, tabs) + lucide-react icons | Works well with keyboards and screen readers, with no fixed visual style |
| State | **Zustand**, saved in the browser's localStorage | Cart, wishlist, and trade mode survive a page refresh |
| Forms | react-hook-form + zod | Prescription form, trade signup, repair request |
| Images | `next/image` (WebP/AVIF) | Fast pages on 4G |
| Data | `lib/data/*` (sample data) behind a single `catalog` module | Can be swapped for the Shopify Storefront API later |
| Quality checks | ESLint, TypeScript strict mode, Playwright smoke tests | Catch bugs before release |

Your machine has Node v20.18 and npm 10.8, which is enough. Git isn't installed, so it's optional; I'd recommend installing it for version history.

---

## Architecture

```mermaid
flowchart TD
    subgraph UI["Pages (app/)"]
        H["Home"]; PLP["Listing pages"]; PDP["Product page"]; LC["Lens configurator"]; CART["Cart / Checkout"]; TR["Trade portal"]; X["Parts, Drops, Repair, Face finder"]
    end
    UI --> C["components/ (UI kit + features)"]
    UI --> S["store/ (Zustand: cart, wishlist, trade mode)"]
    UI --> D["lib/catalog.ts (data access interface)"]
    D --> M["lib/data/*.ts (sample data, v1)"]
    D -.later.-> SH["Shopify Storefront API (v2)"]
```

**Key rule:** pages never import sample data directly. Everything goes through the `catalog` module (`getProducts(filters)`, `getProduct(slug)`, `getDrops()`, …). That keeps the later switch to Shopify to a single file.

---

## Proposed Changes

### 1. Project setup
#### [NEW] `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`
Created with:
```powershell
npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
npm i zustand @radix-ui/react-dialog @radix-ui/react-tabs @radix-ui/react-accordion lucide-react react-hook-form zod @hookform/resolvers clsx
npm i -D @playwright/test
```

#### [NEW] `src/app/globals.css`: brand colours and fonts
```css
@import "tailwindcss";
@theme {
  --color-ink: #111827;        /* replace with logo primary */
  --color-accent: #F97316;     /* CTA colour, replace with logo accent */
  --color-surface: #F7F7F5;
  --color-line: #E5E7EB;
  --font-sans: "Inter", system-ui, sans-serif;
  --radius-card: 14px;
}
```

---

### 2. Folder structure
```text
src/
├── app/
│   ├── layout.tsx                 # Header, footer, mobile bottom nav, WhatsApp float
│   ├── page.tsx                   # Home
│   ├── [category]/page.tsx        # eyeglasses | sunglasses | screen-glasses | kids
│   ├── product/[slug]/page.tsx    # Product detail
│   ├── parts/page.tsx             # Parts & Accessories (USP)
│   ├── drops/page.tsx             # Weekly limited drops + countdown
│   ├── repair/page.tsx            # Repair-by-post request form
│   ├── face-shape/page.tsx        # Face-shape quiz + camera try-on preview
│   ├── cart/page.tsx
│   ├── checkout/page.tsx          # Address → summary → "Place order on WhatsApp"
│   ├── account/page.tsx           # Orders, saved prescriptions, VIU Points (sample data)
│   ├── trade/
│   │   ├── page.tsx               # B2B landing + signup (GSTIN)
│   │   ├── login/page.tsx
│   │   └── catalog/page.tsx       # Wholesale prices, MOQ, bulk order grid
│   ├── about/page.tsx             # Family / founder story
│   ├── help/[topic]/page.tsx      # Returns, warranty, shipping, FAQ
│   ├── not-found.tsx
│   └── sitemap.ts, robots.ts
├── components/
│   ├── ui/                        # Button, Badge, Drawer, Dialog, Input, Price, Rating, Skeleton
│   ├── layout/                    # Header, MegaMenu, SearchBar, Footer, BottomNav, WhatsAppFab
│   ├── product/                   # ProductCard, ProductGrid, Gallery, SizeDiagram, ColorSwatches
│   ├── filters/                   # FilterRail, FilterSheet (mobile), SortBar
│   ├── lens/                      # LensConfigurator (4-step drawer), PrescriptionForm
│   ├── home/                      # Hero, CategoryIcons, ShapeCarousel, DropCountdown, PartsStrip, FounderStory
│   └── trade/                     # BulkOrderTable, TradeGate
├── lib/
│   ├── types.ts                   # Product, Variant, Lens, CartLine, Prescription
│   ├── catalog.ts                 # Data access interface (swap to Shopify later)
│   ├── data/products.ts, parts.ts, lenses.ts, drops.ts
│   ├── whatsapp.ts                # Builds wa.me links with order text
│   └── format.ts                  # ₹ formatting (en-IN)
└── store/
    ├── cart.ts                    # Zustand + persist
    ├── wishlist.ts
    └── trade.ts                   # Trade mode on/off → wholesale prices
```

---

### 3. Data model
#### [NEW] `src/lib/types.ts`
```ts
export type FaceShape = "round" | "oval" | "square" | "heart" | "oblong";
export type Category = "eyeglasses" | "sunglasses" | "screen-glasses" | "kids" | "parts";

export interface Product {
  slug: string; name: string; category: Category;
  shape: "rectangle" | "round" | "cat-eye" | "aviator" | "wayfarer" | "geometric";
  material: "acetate" | "metal" | "tr90" | "titanium";
  gender: "men" | "women" | "unisex" | "kids";
  size: { lens: number; bridge: number; temple: number; label: "S" | "M" | "L" };
  suits: FaceShape[];
  colors: { name: string; hex: string; images: string[] }[];
  price: number; compareAt: number;   // honest "typical retail" price
  wholesale?: { price: number; moq: number };  // shown only in trade mode
  dropId?: string; shipsToday: boolean; rating: number; reviews: number;
  compatibleParts?: string[];          // slugs of matching spare parts
}

export interface LensOption {
  id: string; type: "zero-power" | "single-vision" | "progressive" | "bifocal";
  brand: string; tier: string; features: string[]; price: number;
}

export interface CartLine {
  id: string; productSlug: string; color: string; qty: number;
  lens?: { optionId: string; prescription?: Prescription | "upload-later" };
}
```
Around **40 sample products**, 20 parts, and 6 lens options at launch.

---

### 4. Pages & key features

| Page | What it contains | Notes |
|---|---|---|
| **Layout** | Announcement bar → header (logo, search with suggestions, Trade login, wishlist, cart count) → mega menu → footer; mobile bottom nav (Home, Shop, Try-On, Cart, Account); floating WhatsApp button | Header sticks to the top; mega menu becomes a slide-out menu on mobile |
| **Home** | Category icons → hero carousel → **This Week's Drop countdown** → shape carousel → best sellers → **"Fix your specs: parts from ₹49"** strip → face-shape finder promo → founder story → trust badges (14-day returns, lifetime screws, optometrist-checked) | Built ahead of time on the server, so it loads fast |
| **Listing pages** | Filter sidebar (shape, **face shape**, material, size, colour, gender, price range, *Ships today*) → sort bar → 2-col mobile / 3–4-col desktop grid | Filters are saved in the URL (`?shape=round&face=oval`), so links can be shared and Google can index them; on mobile, filters open as a bottom sheet |
| **Product card** | Image that swaps on hover, wishlist heart, size badge, rating, price + "Compare at ₹X", colour dots, Drop/Ships-today badges | Shows the wholesale price + MOQ in trade mode |
| **Product page** | Gallery + "Try on" button, title, price, colour picker, **size diagram (mm)**, **Select Lenses** (main button) and **Frame only** buttons, pincode check (sample), "Order on WhatsApp", **matching spare parts**, specs, reviews, similar frames | "Add to cart" bar sticks to the bottom on mobile |
| **Lens configurator** | Slide-out panel: ① power type → ② lens package cards (lens brand named, plain-language features) → ③ prescription (enter manually / upload photo / send later) → ④ review and add | The prescription form checks values (SPH −20 to +20, CYL −6 to +6, AXIS 0–180) |
| **Cart / checkout** | Each item shows the frame and lens separately, a coupon box, and a sticky bill summary. Checkout collects the address and shows a summary with COD / partial prepaid options; **"Place order on WhatsApp"** sends the full order as a message | Online payment comes later with Shopify / Razorpay |
| **Parts** | A grid of parts grouped by type (nose pads, temples, screws, cases, cleaning kits), a "find parts for my frame" search, and low prices | A key way for VIU 9 to get found on Google |
| **Drops** | Live countdown, the current drop collection, a past-drops archive, a "Notify me on WhatsApp" signup | |
| **Repair** | Explains how it works in 3 steps, a form (photo upload, problem description, address), and a WhatsApp handoff | |
| **Face-shape finder** | A 4-question quiz that gives a face-shape result and suggested frames; a camera preview that places a frame image over the user's live video | No AR library in this version. Real AR (MediaPipe face landmarks) comes in milestone 4. |
| **Trade portal** | Landing page (benefits, how it works) → signup (shop name, GSTIN, city) → sample login → **wholesale catalogue with a bulk order table** (qty per colour, MOQ check, totals) → order request through WhatsApp | Trade mode is a sample switch kept in the browser |
| **About / Help** | Founder story; return, warranty, and shipping pages | |

---

### 5. Performance, SEO & accessibility
- Pages are built ahead of time on the server; only interactive parts (filters, cart, configurator) run in the browser
- `next/image` with correct image sizes; first-page images load as a priority
- Each product page gets its own title, description, and preview image, plus structured product data that Google can show in search results; a sitemap and robots.txt
- Targets: **Lighthouse ≥ 90** for performance, accessibility, and SEO on mobile
- Everything works with a keyboard, focus stays inside open drawers and dialogs, colour contrast meets WCAG AA

---

## Milestones

```mermaid
flowchart LR
    M1["M1: Foundation<br/>setup, brand colours,<br/>layout, UI kit, data"] --> M2["M2: Shopping<br/>Home, listings,<br/>product page, cart"]
    M2 --> M3["M3: VIU 9 extras<br/>Lens configurator, Parts,<br/>Drops, Repair, Trade, WhatsApp"]
    M3 --> M4["M4: Later<br/>Shopify + Razorpay,<br/>real AR try-on, Hindi"]
```

**This approval covers M1–M3**, which gives you a complete, clickable website that works on sample data. M4 needs Shopify and payment accounts and gets its own plan.

---

## Verification Plan

### Automated
```powershell
npm run lint
npx tsc --noEmit
npm run build
npx playwright test     # smoke tests below
```
Playwright smoke tests:
1. The home page loads, and every main navigation link opens without errors
2. Listing page: applying `shape=round` shows only round frames and updates the URL
3. Product page → Select Lenses → fill in the prescription → add to cart → the cart count is 1 and the total is correct
4. A wrong prescription (e.g. AXIS 200) shows an error
5. Trade mode on → the wholesale price and MOQ appear → the bulk order table rejects quantities below the MOQ
6. Checkout → the "Place order on WhatsApp" link contains the order details

### Manual
- I'll open the site in the browser at mobile (390 px) and desktop (1440 px) widths and check the layout, drawers, and sticky bars, with screenshots in the final walkthrough
- Lighthouse mobile check on the home page and a product page
- Then you look through the site with `npm run dev` → http://localhost:3000 and review the look, wording, and flow
