"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";

function calcRemaining(targetIso: string) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { days, hours, mins, secs };
}

export function DropCountdown({
  targetIso,
  code,
  title,
  claimed,
  batchSize,
}: {
  targetIso: string;
  code: string;
  title: string;
  claimed: number;
  batchSize: number;
}) {
  const [left, setLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setLeft(calcRemaining(targetIso));
    const t = setInterval(() => setLeft(calcRemaining(targetIso)), 1000);
    return () => clearInterval(t);
  }, [targetIso]);

  const pct = Math.min(100, Math.round((claimed / batchSize) * 100));

  return (
    <div className="rounded-3xl bg-ink p-6 text-white sm:p-8 lg:p-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-gold/20 border border-gold/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-gold">
            <Clock className="h-3.5 w-3.5" />
            <span>{code} · Live Limited Batch</span>
          </div>
          <h2 className="mt-4 font-display text-2xl font-semibold sm:text-3xl">
            {title}
          </h2>
          <p className="mt-2 text-sm text-white/75">
            Small-batch designer runs released straight from our wholesale factory
            lines. Once sold out, the exact finish never returns.
          </p>

          <div className="mt-5 max-w-sm">
            <div className="flex justify-between text-xs text-white/70 tabular-nums">
              <span>{claimed} claimed</span>
              <span>{batchSize - claimed} pairs left of {batchSize}</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start gap-4 lg:items-end">
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {[
              { label: "Days", value: mounted ? left.days : 6 },
              { label: "Hrs", value: mounted ? left.hours : 14 },
              { label: "Min", value: mounted ? left.mins : 28 },
              { label: "Sec", value: mounted ? left.secs : 40 },
            ].map((u) => (
              <div
                key={u.label}
                className="flex w-16 flex-col items-center rounded-2xl border border-white/15 bg-white/5 py-3 sm:w-20"
              >
                <span className="font-display text-2xl font-semibold tabular-nums text-gold">
                  {String(u.value).padStart(2, "0")}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-white/60">
                  {u.label}
                </span>
              </div>
            ))}
          </div>

          <Link href="/drops">
            <Button variant="accent" size="md">
              Shop {code}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
