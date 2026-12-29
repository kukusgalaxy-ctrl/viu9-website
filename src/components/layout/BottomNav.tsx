"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ScanFace, ShoppingBag, User } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { cn } from "@/lib/format";

const ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/eyeglasses", label: "Shop", icon: LayoutGrid },
  { href: "/face-shape", label: "Try On", icon: ScanFace },
  { href: "/cart", label: "Cart", icon: ShoppingBag, isCart: true },
  { href: "/account", label: "Account", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();
  const count = useCartStore((s) => s.lines.reduce((a, l) => a + l.qty, 0));

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-surface/95 backdrop-blur-md lg:hidden"
    >
      <div className="grid grid-cols-5">
        {ITEMS.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium",
                active ? "text-ink" : "text-muted"
              )}
            >
              <span className="relative">
                <Icon className={cn("h-5 w-5", active && "text-accent-deep")} />
                {item.isCart && count > 0 ? (
                  <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[9px] font-bold text-white tabular-nums">
                    {count}
                  </span>
                ) : null}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
