"use client";

import React, { useState } from "react";
import { CheckCircle2, MessageCircle, PackageCheck, Truck, Wrench } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const ISSUES = [
  "Broken / bent temple arm",
  "Missing or stripped screw / hinge",
  "Worn-out nose pads",
  "Loose alignment / crooked fit",
  "Ultrasonic deep clean & polish",
  "Lens refit into existing frame",
];

export default function RepairPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [issue, setIssue] = useState(ISSUES[0]);
  const [notes, setNotes] = useState("");
  const [ticketUrl, setTicketUrl] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    const msg = [
      `VIU 9 Repair-by-Post Request`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      `City: ${city || "Not specified"}`,
      `Issue: ${issue}`,
      `Notes: ${notes || "Will share photos next"}`,
      ``,
      `Please confirm repair estimate and courier address.`,
    ].join("\n");
    setTicketUrl(buildWhatsAppUrl(msg));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-2xl">
        <Badge tone="accent">Service Nobody Else Offers</Badge>
        <h1 className="mt-3 font-display text-3xl font-semibold text-ink sm:text-4xl">
          Repair &amp; Refit by Post
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Don&apos;t throw away a favourite ₹4,000 frame because of a ₹50 hinge or
          broken arm. Our wholesale parts bin lets us restore nearly any metal,
          titanium, or acetate spectacle.
        </p>
      </div>

      {/* 3 Steps */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: MessageCircle,
            step: "Step 01",
            title: "Send Photos & Estimate",
            desc: "Share 2 quick photos of the damage on WhatsApp. We reply with an exact honest repair cost (usually ₹149–₹499).",
          },
          {
            icon: Truck,
            step: "Step 02",
            title: "Courier Your Frame",
            desc: "Pack it safely and ship via any courier (or book our pickup partner in select cities).",
          },
          {
            icon: PackageCheck,
            step: "Step 03",
            title: "Fixed, Cleaned & Returned",
            desc: "We replace parts, align the bridge, ultrasonically clean your lenses, and dispatch back in 48 hours.",
          },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.step} className="rounded-3xl border border-line bg-white p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-warm text-gold-deep">
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-4 text-[11px] font-bold uppercase tracking-widest text-gold-deep">
                {s.step}
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-ink">
                {s.title}
              </h2>
              <p className="mt-1 text-sm text-muted">{s.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Form */}
      <div className="grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-3xl border border-line bg-white p-6 sm:p-8 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold text-ink">
            Request a Repair Ticket
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name *"
              className="h-11 rounded-xl border border-line bg-surface px-4 text-sm"
            />
            <input
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="WhatsApp Mobile Number *"
              className="h-11 rounded-xl border border-line bg-surface px-4 text-sm tabular-nums"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Your City"
              className="h-11 rounded-xl border border-line bg-surface px-4 text-sm"
            />
            <select
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              aria-label="Repair issue"
              className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm leading-normal text-ink"
            >
              {ISSUES.map((i) => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
          </div>

          <textarea
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe the frame material or damage (you can attach photos in WhatsApp right after)..."
            className="w-full rounded-xl border border-line bg-surface p-4 text-sm"
          />

          <Button type="submit" variant="accent" size="lg" className="w-full sm:w-auto">
            <Wrench className="h-4 w-4" />
            Get Free Estimate on WhatsApp
          </Button>

          {ticketUrl ? (
            <div className="rounded-2xl border border-success/30 bg-success/10 p-4 flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-success">
                <CheckCircle2 className="h-5 w-5" />
                Ticket ready! Attach your photo inside WhatsApp.
              </span>
              <a href={ticketUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="primary" size="sm">
                  Open WhatsApp
                </Button>
              </a>
            </div>
          ) : null}
        </form>

        <aside className="lg:col-span-5 rounded-3xl bg-ink p-7 text-white space-y-4">
          <h3 className="font-display text-xl font-semibold text-gold">
            Typical Transparent Rates
          </h3>
          <ul className="divide-y divide-white/10 text-sm">
            {[
              ["Nose pad pair + screws", "₹79 (FREE on VIU 9 frames)"],
              ["Spring hinge screw extraction", "₹149"],
              ["Full temple arm pair replacement", "₹299–₹449"],
              ["Ultrasonic deep clean & align", "₹129"],
              ["Complete tune-up bundle", "₹349"],
            ].map(([label, price]) => (
              <li key={label} className="flex justify-between gap-3 py-3">
                <span className="text-white/80">{label}</span>
                <span className="font-semibold text-gold text-right">{price}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-white/60">
            *Return courier charges calculated by pincode. Free estimate before
            you ship anything.
          </p>
        </aside>
      </div>
    </div>
  );
}
