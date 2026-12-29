"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface TradeState {
  isTradeMode: boolean;
  shopName: string;
  gstin: string;
  city: string;
  login: (details?: { shopName?: string; gstin?: string; city?: string }) => void;
  logout: () => void;
}

export const useTradeStore = create<TradeState>()(
  persist(
    (set) => ({
      isTradeMode: false,
      shopName: "",
      gstin: "",
      city: "",
      login: (details) =>
        set({
          isTradeMode: true,
          shopName: details?.shopName || "Partner Optical Studio",
          gstin: details?.gstin || "29ABCDE1234F1Z5",
          city: details?.city || "Bengaluru",
        }),
      logout: () =>
        set({
          isTradeMode: false,
          shopName: "",
          gstin: "",
          city: "",
        }),
    }),
    { name: "viu9-trade-v1" }
  )
);
