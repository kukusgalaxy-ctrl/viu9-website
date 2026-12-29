import type { Drop } from "../types";

export const DROPS: Drop[] = [
  {
    id: "drop-09",
    code: "DROP 09",
    title: "The Champagne Wire Capsule",
    subtitle:
      "Ultra-slim beta-titanium & champagne-gold silhouettes pulled straight from our master supplier line. Small batch — never restocked in the same finish.",
    status: "live",
    // Set safely in the future relative to 2026-12-29
    endsAt: "2027-01-05T18:30:00.000Z",
    batchSize: 120,
    claimed: 84,
    productSlugs: [
      "aurum-round-gold",
      "celeste-cateye-terracotta",
      "vanguard-aviator-gold",
      "lumen-geometric-clear",
    ],
  },
  {
    id: "drop-10",
    code: "DROP 10",
    title: "Midnight Acetate Edit",
    subtitle:
      "Hand-polished Mazzucchelli-inspired 8mm acetate frames in deep ink, smoked olive, and warm espresso tortoise.",
    status: "upcoming",
    endsAt: "2027-01-12T18:30:00.000Z",
    batchSize: 100,
    claimed: 0,
    productSlugs: ["mercer-rect-midnight", "solis-wayfarer-tortoise"],
  },
  {
    id: "drop-08",
    code: "DROP 08",
    title: "Zero-Weight TR90 Series",
    subtitle:
      "Sub-14g flexible frames engineered for 10-hour desk days. Sold out in 4 days.",
    status: "archive",
    endsAt: "2026-12-18T18:30:00.000Z",
    batchSize: 150,
    claimed: 150,
    productSlugs: ["drift-round-slate", "kora-rect-tr90"],
  },
];
