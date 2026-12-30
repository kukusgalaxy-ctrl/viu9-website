-- =============================================================================
-- VIU 9 — Initial Seed Data (Coupons, Drops, Lens Brands)
-- Run AFTER 0001_viu9_schema.sql in Supabase SQL Editor.
-- Product rows can be imported from `src/lib/data/products.ts` via Admin CSV
-- or using the generated seed script (`npm run db:seed`).
-- =============================================================================

insert into public.coupons (code, kind, value, min_order_inr, max_discount_inr, active)
values
  ('FIRST200', 'flat', 200, 999, 200, true),
  ('VIU10', 'percent', 10, 0, 1000, true),
  ('PARTS50', 'flat', 50, 299, 50, true)
on conflict (code) do nothing;

insert into public.drops (id, code, title, subtitle, status, ends_at, batch_size, claimed)
values
  ('drop-09', 'DROP 09', 'The Champagne Wire Capsule', 'Ultra-slim beta-titanium & champagne-gold silhouettes pulled straight from our master supplier line. Small batch — never restocked in the same finish.', 'live', '2027-01-05T18:30:00Z', 120, 84),
  ('drop-10', 'DROP 10', 'Midnight Acetate Edit', 'Hand-polished 8mm acetate frames in deep ink, smoked olive, and warm espresso tortoise.', 'upcoming', '2027-01-12T18:30:00Z', 100, 0),
  ('drop-08', 'DROP 08', 'Zero-Weight TR90 Series', 'Sub-14g flexible frames engineered for 10-hour desk days. Sold out in 4 days.', 'archive', '2026-12-18T18:30:00Z', 150, 150)
on conflict (id) do nothing;

insert into public.lens_options (id, lens_type, brand, tier, refractive_index, tagline, features, price_inr, warranty, recommended)
values
  ('zero-bluecut', 'zero-power', 'VIU 9 ClearShield', 'Blue-Cut Anti-Glare', '1.56', 'Zero power everyday screen protection for laptops & phones', array['Filters harmful blue-violet light', 'Anti-reflective & UV400 coating', 'Hydrophobic smudge-resistant layer'], 499, '6 months coating warranty', true),
  ('sv-essential', 'single-vision', 'VIU 9 Optical Lab', 'Essential CR-39 Hard Coat', '1.50', 'Honest everyday prescription lenses — zero hidden upsells', array['Scratch-resistant hard coat', 'Standard anti-glare finish', 'Optometrist verified before dispatch'], 599, '6 months warranty', false),
  ('sv-crizal-rock', 'single-vision', 'Essilor Crizal', 'Crizal Rock Thin 1.60', '1.60', 'Ultra-durable, thin lenses built for heavy daily wear', array['High scratch & smudge resistance', '20% thinner for powers up to ±4.00', 'UV400 + crisp night-driving clarity'], 1699, '1-year Essilor authenticity warranty', true),
  ('sv-zeiss-duravision', 'single-vision', 'Zeiss', 'DuraVision Platinum 1.67', '1.67', 'Precision German optics engineered for high & cylindrical powers', array['35% thinner & feather-light profile', 'Flagship anti-static dust-free coating', 'High astigmatism & power accuracy'], 2999, '1-year Zeiss warranty + free remake', false),
  ('prog-hoya-sync', 'progressive', 'Hoya', 'Amplitude Freeform Progressive', '1.60', 'Seamless distance, screen & reading zones in one lens', array['Wide corridor for faster adaptation', 'Anti-glare + UV400 protection', 'Individual fitting checked by optometrist'], 3499, '1-year adaptation & coating warranty', true),
  ('bifocal-d-segment', 'bifocal', 'VIU 9 Optical Lab', 'Kryptok / D-Segment Bifocal', '1.56', 'Reliable dual-vision clarity for distance and close reading', array['Crisp near-vision reading segment', 'Anti-reflective everyday coating', 'Optometrist power verification'], 1199, '6 months warranty', false)
on conflict (id) do nothing;
