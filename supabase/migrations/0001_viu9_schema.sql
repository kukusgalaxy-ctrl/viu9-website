-- =============================================================================
-- VIU 9 — Initial Production Database Schema (Supabase / PostgreSQL)
-- Security built in from day one:
--   • Row Level Security (RLS) enabled on every table
--   • Wholesale prices isolated in `variant_wholesale_pricing` (approved B2B + admin only)
--   • Private storage bucket `customer-uploads` for Rx & repair damage photos
--   • Atomic stock reservation RPC prevents overselling Limited Drops
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. ENUMS
-- -----------------------------------------------------------------------------
create type public.user_role as enum ('customer', 'trade', 'optometrist', 'admin');
create type public.trade_status as enum ('pending', 'approved', 'rejected', 'suspended');
create type public.order_channel as enum ('d2c', 'b2b');
create type public.order_status as enum (
  'pending_payment',
  'confirmed',
  'rx_verification',
  'in_lab',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
  'rto'
);
create type public.payment_status as enum ('unpaid', 'partial_paid', 'paid', 'refunded');
create type public.payment_mode as enum (
  'gpay',
  'phonepe',
  'paytm',
  'upi',
  'card',
  'partial-prepaid',
  'cod'
);
create type public.repair_status as enum (
  'requested',
  'estimate_sent',
  'approved',
  'received',
  'repairing',
  'shipped',
  'completed',
  'cancelled'
);

-- -----------------------------------------------------------------------------
-- 2. PROFILES & ROLES
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  email text,
  role public.user_role not null default 'customer',
  viu_points integer not null default 0 check (viu_points >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'optometrist')
  );
$$;

-- -----------------------------------------------------------------------------
-- 3. B2B TRADE ACCOUNTS (GSTIN Verification)
-- -----------------------------------------------------------------------------
create table public.trade_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  shop_name text not null,
  owner_name text,
  phone text not null,
  email text,
  gstin text not null check (gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$'),
  city text not null,
  state text,
  status public.trade_status not null default 'pending',
  credit_limit_inr integer not null default 0 check (credit_limit_inr >= 0),
  notes text,
  approved_by uuid references auth.users (id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (gstin)
);

create or replace function public.is_approved_trade()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.trade_accounts
    where user_id = auth.uid() and status = 'approved'
  );
$$;

-- -----------------------------------------------------------------------------
-- 4. CATALOG: PRODUCTS, VARIANTS, PROTECTED WHOLESALE PRICING, LENSES, DROPS
-- -----------------------------------------------------------------------------
create table public.drops (
  id text primary key,
  code text not null,
  title text not null,
  subtitle text not null,
  status text not null check (status in ('live', 'upcoming', 'archive')),
  ends_at timestamptz not null,
  batch_size integer not null check (batch_size > 0),
  claimed integer not null default 0 check (claimed >= 0),
  created_at timestamptz not null default now()
);

create table public.products (
  id text primary key,
  slug text not null unique,
  sku text not null unique,
  name text not null,
  tagline text not null,
  category text not null check (category in ('eyeglasses', 'sunglasses', 'screen-glasses', 'kids', 'parts')),
  part_category text,
  shape text not null,
  material text not null,
  gender text not null,
  lens_mm integer not null default 0,
  bridge_mm integer not null default 0,
  temple_mm integer not null default 0,
  size_label text not null check (size_label in ('S', 'M', 'L')),
  weight_grams integer not null default 0,
  suits text[] not null default '{}',
  hsn_code text not null default '9003',
  gst_rate_pct numeric(4,2) not null default 12.00,
  drop_id text references public.drops (id) on delete set null,
  featured boolean not null default false,
  bestseller boolean not null default false,
  ships_today boolean not null default true,
  active boolean not null default true,
  description text not null,
  highlights text[] not null default '{}',
  compatible_parts text[] not null default '{}',
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products (id) on delete cascade,
  color_name text not null,
  color_hex text not null,
  lens_tint text,
  rim_style text,
  image_urls text[] not null default '{}',
  price_inr integer not null check (price_inr > 0),
  compare_at_inr integer not null default 0,
  stock_qty integer not null default 0 check (stock_qty >= 0),
  active boolean not null default true,
  unique (product_id, color_name)
);

-- Isolated table so retail buyers can NEVER query wholesale margins via PostgREST!
create table public.variant_wholesale_pricing (
  variant_id uuid primary key references public.product_variants (id) on delete cascade,
  wholesale_price_inr integer not null check (wholesale_price_inr > 0),
  moq integer not null check (moq >= 1),
  pack_size integer not null check (pack_size >= 1)
);

create table public.lens_options (
  id text primary key,
  lens_type text not null check (lens_type in ('zero-power', 'single-vision', 'progressive', 'bifocal')),
  brand text not null,
  tier text not null,
  refractive_index text not null,
  tagline text not null,
  features text[] not null default '{}',
  price_inr integer not null check (price_inr >= 0),
  warranty text not null,
  recommended boolean not null default false,
  hsn_code text not null default '9001',
  active boolean not null default true
);

create table public.coupons (
  code text primary key,
  kind text not null check (kind in ('percent', 'flat')),
  value integer not null check (value > 0),
  min_order_inr integer not null default 0,
  max_discount_inr integer,
  usage_limit integer,
  used_count integer not null default 0,
  active boolean not null default true,
  expires_at timestamptz
);

-- -----------------------------------------------------------------------------
-- 5. PRESCRIPTIONS (Private Health Data)
-- -----------------------------------------------------------------------------
create table public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  patient_name text,
  od_sph numeric(5,2) check (od_sph between -20 and 20),
  od_cyl numeric(4,2) check (od_cyl between -6 and 6),
  od_axis integer check (od_axis between 0 and 180),
  os_sph numeric(5,2) check (os_sph between -20 and 20),
  os_cyl numeric(4,2) check (os_cyl between -6 and 6),
  os_axis integer check (os_axis between 0 and 180),
  pd_mm numeric(4,1) check (pd_mm between 48 and 78),
  storage_path text, -- Private bucket object key (signed URLs only)
  verified_by uuid references auth.users (id),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 6. ORDERS, IMMUTABLE LINE SNAPSHOTS, PAYMENTS
-- -----------------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users (id) on delete set null,
  trade_account_id uuid references public.trade_accounts (id) on delete set null,
  channel public.order_channel not null default 'd2c',
  status public.order_status not null default 'pending_payment',
  payment_mode public.payment_mode not null,
  payment_status public.payment_status not null default 'unpaid',
  amount_due_now_inr integer not null check (amount_due_now_inr >= 0),
  subtotal_inr integer not null check (subtotal_inr >= 0),
  discount_inr integer not null default 0 check (discount_inr >= 0),
  shipping_inr integer not null default 0 check (shipping_inr >= 0),
  gst_inr integer not null default 0 check (gst_inr >= 0),
  total_inr integer not null check (total_inr >= 0),
  coupon_code text references public.coupons (code),
  customer_name text not null,
  customer_phone text not null,
  shipping_address jsonb not null,
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  shiprocket_order_id text,
  tracking_awb text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id text not null references public.products (id),
  variant_id uuid references public.product_variants (id),
  sku text not null,
  product_name text not null,
  color_name text not null,
  qty integer not null check (qty > 0),
  unit_price_inr integer not null check (unit_price_inr >= 0),
  lens_option_id text references public.lens_options (id),
  lens_brand text,
  lens_price_inr integer not null default 0,
  prescription_id uuid references public.prescriptions (id),
  rx_snapshot jsonb,
  line_total_inr integer not null check (line_total_inr >= 0)
);

-- -----------------------------------------------------------------------------
-- 7. REPAIR TICKETS, DROP WAITLIST, VERIFIED REVIEWS, WEBHOOK EVENTS
-- -----------------------------------------------------------------------------
create table public.repair_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_code text not null unique,
  user_id uuid references auth.users (id) on delete set null,
  customer_name text not null,
  phone text not null,
  city text,
  issue text not null,
  notes text,
  photo_paths text[] not null default '{}',
  estimate_inr integer check (estimate_inr >= 0),
  status public.repair_status not null default 'requested',
  tracking_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.drop_waitlist (
  id uuid primary key default gen_random_uuid(),
  drop_id text not null references public.drops (id) on delete cascade,
  contact text not null,
  channel text not null check (channel in ('whatsapp', 'email')),
  created_at timestamptz not null default now(),
  unique (drop_id, contact)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  order_id uuid references public.orders (id) on delete set null,
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  photo_urls text[] not null default '{}',
  verified_buyer boolean not null default false,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- Prevents duplicate Razorpay/Shiprocket webhook processing (idempotency)
create table public.webhook_events (
  event_id text primary key,
  provider text not null,
  event_type text not null,
  received_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 8. ATOMIC STOCK RESERVATION FUNCTION (Prevents Drop Overselling)
-- -----------------------------------------------------------------------------
create or replace function public.decrement_variant_stock(p_variant_id uuid, p_qty integer)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  updated_rows integer;
begin
  if p_qty <= 0 then
    return false;
  end if;
  update public.product_variants
    set stock_qty = stock_qty - p_qty
    where id = p_variant_id and stock_qty >= p_qty;
  get diagnostics updated_rows = row_count;
  return updated_rows = 1;
end;
$$;

-- -----------------------------------------------------------------------------
-- 9. INDEXES
-- -----------------------------------------------------------------------------
create index idx_products_category on public.products (category) where active;
create index idx_products_drop on public.products (drop_id) where drop_id is not null;
create index idx_variants_product on public.product_variants (product_id);
create index idx_orders_user on public.orders (user_id, created_at desc);
create index idx_orders_status on public.orders (status);
create index idx_order_items_order on public.order_items (order_id);
create index idx_repairs_phone on public.repair_tickets (phone);
create index idx_reviews_product on public.reviews (product_id) where approved;

-- -----------------------------------------------------------------------------
-- 10. ROW LEVEL SECURITY (RLS) POLICIES
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.trade_accounts enable row level security;
alter table public.drops enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.variant_wholesale_pricing enable row level security;
alter table public.lens_options enable row level security;
alter table public.coupons enable row level security;
alter table public.prescriptions enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.repair_tickets enable row level security;
alter table public.drop_waitlist enable row level security;
alter table public.reviews enable row level security;
alter table public.webhook_events enable row level security;

-- Profiles
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id or public.is_staff());
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "Admins manage profiles" on public.profiles for all using (public.is_admin());

-- Trade accounts (owner sees own; only admin approves)
create policy "Owner reads own trade account" on public.trade_accounts for select using (auth.uid() = user_id or public.is_admin());
create policy "Anyone signed in can apply for trade" on public.trade_accounts for insert with check (auth.uid() = user_id and status = 'pending');
create policy "Admins manage trade accounts" on public.trade_accounts for all using (public.is_admin());

-- Public read-only catalog
create policy "Public reads drops" on public.drops for select using (true);
create policy "Public reads active products" on public.products for select using (active or public.is_admin());
create policy "Public reads active variants" on public.product_variants for select using (active or public.is_admin());
create policy "Public reads active lenses" on public.lens_options for select using (active or public.is_admin());

-- Admin writes catalog
create policy "Admins manage drops" on public.drops for all using (public.is_admin());
create policy "Admins manage products" on public.products for all using (public.is_admin());
create policy "Admins manage variants" on public.product_variants for all using (public.is_admin());
create policy "Admins manage lenses" on public.lens_options for all using (public.is_admin());
create policy "Admins manage coupons" on public.coupons for all using (public.is_admin());

-- PROTECTED WHOLESALE PRICING: strictly approved B2B dealers + admins ONLY
create policy "Approved trade reads wholesale pricing"
  on public.variant_wholesale_pricing for select
  using (public.is_approved_trade() or public.is_admin());
create policy "Admins manage wholesale pricing"
  on public.variant_wholesale_pricing for all
  using (public.is_admin());

-- Prescriptions: private health data
create policy "Owner or staff reads Rx" on public.prescriptions for select using (auth.uid() = user_id or public.is_staff());
create policy "Owner inserts Rx" on public.prescriptions for insert with check (auth.uid() = user_id);
create policy "Staff updates Rx verification" on public.prescriptions for update using (public.is_staff());

-- Orders & Order Items: owner or staff read; writes happen via service-role API routes
create policy "Owner or staff reads orders" on public.orders for select using (auth.uid() = user_id or public.is_staff());
create policy "Admins manage orders" on public.orders for all using (public.is_admin());
create policy "Owner or staff reads order items" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_staff()))
);
create policy "Admins manage order items" on public.order_items for all using (public.is_admin());

-- Repair tickets
create policy "Owner or admin reads repairs" on public.repair_tickets for select using (auth.uid() = user_id or public.is_admin());
create policy "Admins manage repairs" on public.repair_tickets for all using (public.is_admin());

-- Drop waitlist (admin read; writes via API route)
create policy "Admins manage waitlist" on public.drop_waitlist for all using (public.is_admin());

-- Reviews
create policy "Public reads approved reviews" on public.reviews for select using (approved or auth.uid() = user_id or public.is_admin());
create policy "Signed-in users submit reviews" on public.reviews for insert with check (auth.uid() = user_id and approved = false);
create policy "Admins moderate reviews" on public.reviews for all using (public.is_admin());

-- Webhook events: service-role only (no client policies)

-- -----------------------------------------------------------------------------
-- 11. STORAGE BUCKETS (Public Product Media + Private Customer Uploads)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
  values ('product-media', 'product-media', true)
  on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
  values ('customer-uploads', 'customer-uploads', false)
  on conflict (id) do nothing;
