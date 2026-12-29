"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLine } from "@/lib/types";

interface CartState {
  lines: CartLine[];
  coupon: string;
  addLine: (line: Omit<CartLine, "id">) => void;
  updateQty: (id: string, qty: number) => void;
  removeLine: (id: string) => void;
  setCoupon: (code: string) => void;
  clear: () => void;
}

function makeLineId(line: Omit<CartLine, "id">): string {
  return [
    line.productSlug,
    line.color,
    line.isWholesale ? "B2B" : "D2C",
    line.lens?.optionId ?? "frame-only",
  ].join("::");
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      coupon: "",
      addLine: (incoming) =>
        set((state) => {
          const id = makeLineId(incoming);
          const existing = state.lines.find((l) => l.id === id);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.id === id ? { ...l, qty: l.qty + incoming.qty } : l
              ),
            };
          }
          return { lines: [...state.lines, { ...incoming, id }] };
        }),
      updateQty: (id, qty) =>
        set((state) => ({
          lines:
            qty <= 0
              ? state.lines.filter((l) => l.id !== id)
              : state.lines.map((l) => (l.id === id ? { ...l, qty } : l)),
        })),
      removeLine: (id) =>
        set((state) => ({
          lines: state.lines.filter((l) => l.id !== id),
        })),
      setCoupon: (coupon) => set({ coupon: coupon.trim().toUpperCase() }),
      clear: () => set({ lines: [], coupon: "" }),
    }),
    { name: "viu9-cart-v1" }
  )
);

export function computeCouponDiscount(subtotal: number, coupon: string): number {
  const code = coupon.trim().toUpperCase();
  if (!code || subtotal <= 0) return 0;
  if (code === "VIU10") return Math.round(subtotal * 0.1);
  if (code === "FIRST200" && subtotal >= 999) return 200;
  if (code === "PARTS50" && subtotal >= 299) return 50;
  return 0;
}
