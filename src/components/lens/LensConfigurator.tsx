"use client";

import React, { useState } from "react";
import { Check, ShieldCheck, X, ArrowLeft, Eye } from "lucide-react";
import type { LensOption, Prescription, Product } from "@/lib/types";
import { getLensOptions, getLensTypes } from "@/lib/catalog";
import { formatINR, cn } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const DEFAULT_EYE = { sph: "0.00", cyl: "0.00", axis: "0" };

function parseNum(v: string): number | null {
  if (v.trim() === "") return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function LensConfigurator({
  open,
  onClose,
  product,
  colorName,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  product: Product;
  colorName: string;
  onConfirm: (payload: {
    option: LensOption;
    prescription?: Prescription | "upload-later" | "email-later";
  }) => void;
}) {
  const lensTypes = getLensTypes();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedType, setSelectedType] =
    useState<LensOption["type"]>("single-vision");
  const [selectedLens, setSelectedLens] = useState<LensOption | null>(null);
  const [rxMode, setRxMode] = useState<"manual" | "upload-later" | "email-later">(
    "manual"
  );
  const [rx, setRx] = useState<Prescription>({
    right: { ...DEFAULT_EYE },
    left: { ...DEFAULT_EYE },
    pd: "63",
    patientName: "",
  });
  const [error, setError] = useState("");

  if (!open) return null;

  const optionsForType = getLensOptions(selectedType);

  const validateRx = (): string | null => {
    if (selectedType === "zero-power" || rxMode !== "manual") return null;
    for (const [label, eye] of [
      ["Right Eye (OD)", rx.right],
      ["Left Eye (OS)", rx.left],
    ] as const) {
      const sph = parseNum(eye.sph);
      const cyl = parseNum(eye.cyl);
      const axis = parseNum(eye.axis);
      if (sph === null || sph < -20 || sph > 20) {
        return `${label} SPH must be between -20.00 and +20.00.`;
      }
      if (cyl === null || cyl < -6 || cyl > 6) {
        return `${label} CYL must be between -6.00 and +6.00.`;
      }
      if (axis === null || axis < 0 || axis > 180) {
        return `${label} AXIS must be between 0 and 180.`;
      }
    }
    const pd = parseNum(rx.pd);
    if (pd === null || pd < 48 || pd > 78) {
      return "PD (Pupillary Distance) must be between 48 and 78 mm.";
    }
    return null;
  };

  const handleNextFromRx = () => {
    const err = validateRx();
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setStep(4);
  };

  const totalPrice = product.price + (selectedLens?.price ?? 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Lens Configurator"
    >
      <div
        className="fixed inset-0 bg-ink/55 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 flex h-full w-full max-w-xl flex-col bg-surface shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-line bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            {step > 1 ? (
              <button
                type="button"
                aria-label="Previous step"
                onClick={() => {
                  setError("");
                  setStep((s) => (s === 3 && selectedType === "zero-power" ? 2 : ((s - 1) as 1 | 2 | 3)));
                }}
                className="rounded-full p-1.5 text-ink hover:bg-surface-warm cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : null}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-gold-deep">
                Step {step} of 4 · {product.name}
              </p>
              <h2 className="font-display text-lg font-semibold text-ink">
                {step === 1 && "Choose your power type"}
                {step === 2 && "Select transparent lens brand"}
                {step === 3 && "Enter your prescription"}
                {step === 4 && "Review frame + lens"}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lens configurator"
            className="rounded-full p-2 text-ink hover:bg-surface-warm cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step progress bar */}
        <div className="grid grid-cols-4 gap-1 bg-white px-5 pb-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={cn(
                "h-1 rounded-full transition-colors",
                i <= step ? "bg-gold" : "bg-line"
              )}
            />
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {step === 1 ? (
            <div className="space-y-3">
              <p className="text-sm text-muted">
                No hidden upselling — we name the lens brand upfront and our
                qualified optometrist verifies every power before dispatch.
              </p>
              {lensTypes.map((lt) => (
                <button
                  key={lt.id}
                  type="button"
                  onClick={() => {
                    setSelectedType(lt.id);
                    setSelectedLens(null);
                    setStep(2);
                  }}
                  className={cn(
                    "w-full rounded-2xl border bg-white p-4 text-left transition-all hover:border-ink cursor-pointer",
                    selectedType === lt.id ? "border-ink ring-1 ring-ink/15" : "border-line"
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-display text-base font-semibold text-ink">
                        {lt.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">{lt.description}</p>
                    </div>
                    <Eye className="h-5 w-5 shrink-0 text-gold-deep" />
                  </div>
                </button>
              ))}
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-3">
              {optionsForType.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSelectedLens(opt);
                    setStep(opt.type === "zero-power" ? 4 : 3);
                  }}
                  className={cn(
                    "w-full rounded-2xl border bg-white p-4 text-left transition-all hover:border-ink cursor-pointer",
                    selectedLens?.id === opt.id
                      ? "border-ink ring-1 ring-ink/20"
                      : "border-line"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-gold-deep">
                          {opt.brand}
                        </span>
                        <Badge tone="neutral">Index {opt.index}</Badge>
                        {opt.recommended ? (
                          <Badge tone="accent">Recommended</Badge>
                        ) : null}
                      </div>
                      <h3 className="mt-1 font-display text-base font-semibold text-ink">
                        {opt.tier}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted">{opt.tagline}</p>
                    </div>
                    <span className="shrink-0 font-display text-base font-bold tabular-nums text-ink">
                      +{formatINR(opt.price)}
                    </span>
                  </div>
                  <ul className="mt-3 space-y-1">
                    {opt.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-center gap-1.5 text-xs text-ink-soft"
                      >
                        <Check className="h-3.5 w-3.5 shrink-0 text-success" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2.5 text-[11px] font-medium text-muted">
                    {opt.warranty}
                  </p>
                </button>
              ))}
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2 rounded-full border border-line bg-white p-1">
                {[
                  { id: "manual", label: "Enter Manually" },
                  { id: "upload-later", label: "Send on WhatsApp" },
                  { id: "email-later", label: "Email Later" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setRxMode(tab.id as typeof rxMode);
                      setError("");
                    }}
                    className={cn(
                      "rounded-full py-2 text-xs font-medium transition-colors cursor-pointer",
                      rxMode === tab.id
                        ? "bg-ink text-white"
                        : "text-muted hover:text-ink"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {rxMode === "manual" ? (
                <div className="space-y-4 rounded-2xl border border-line bg-white p-4">
                  {(["right", "left"] as const).map((side) => (
                    <div key={side}>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink">
                        {side === "right" ? "Right Eye (OD)" : "Left Eye (OS)"}
                      </p>
                      <div className="grid grid-cols-3 gap-2.5">
                        <div>
                          <label className="text-[11px] text-muted">
                            SPH (-20 to +20)
                          </label>
                          <input
                            type="number"
                            step="0.25"
                            value={rx[side].sph}
                            onChange={(e) =>
                              setRx({
                                ...rx,
                                [side]: { ...rx[side], sph: e.target.value },
                              })
                            }
                            aria-label={`${side} eye SPH`}
                            className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-muted">
                            CYL (-6 to +6)
                          </label>
                          <input
                            type="number"
                            step="0.25"
                            value={rx[side].cyl}
                            onChange={(e) =>
                              setRx({
                                ...rx,
                                [side]: { ...rx[side], cyl: e.target.value },
                              })
                            }
                            aria-label={`${side} eye CYL`}
                            className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-muted">
                            AXIS (0–180)
                          </label>
                          <input
                            type="number"
                            step="1"
                            value={rx[side].axis}
                            onChange={(e) =>
                              setRx({
                                ...rx,
                                [side]: { ...rx[side], axis: e.target.value },
                              })
                            }
                            aria-label={`${side} eye AXIS`}
                            className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm tabular-nums"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-line">
                    <div>
                      <label className="text-[11px] text-muted">
                        PD (Pupillary Distance, mm)
                      </label>
                      <input
                        type="number"
                        value={rx.pd}
                        onChange={(e) => setRx({ ...rx, pd: e.target.value })}
                        aria-label="Pupillary Distance"
                        className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-muted">
                        Patient Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={rx.patientName}
                        onChange={(e) =>
                          setRx({ ...rx, patientName: e.target.value })
                        }
                        placeholder="e.g. Ananya"
                        className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-gold bg-white p-5 text-sm text-ink-soft">
                  {rxMode === "upload-later"
                    ? "We'll attach a note to your order so you can simply share your prescription photo on WhatsApp (+91 88677 32045) right after checkout."
                    : "Complete checkout today and reply to your confirmation email with your prescription anytime within 7 days."}
                </div>
              )}

              {error ? (
                <p
                  role="alert"
                  className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs font-medium text-danger"
                >
                  {error}
                </p>
              ) : null}

              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleNextFromRx}
              >
                Continue to Review
              </Button>
            </div>
          ) : null}

          {step === 4 && selectedLens ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-line bg-white p-5 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted">
                    Frame: <strong className="text-ink">{product.name}</strong> ({colorName})
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatINR(product.price)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">
                    Lens:{" "}
                    <strong className="text-ink">
                      {selectedLens.brand} · {selectedLens.tier}
                    </strong>
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatINR(selectedLens.price)}
                  </span>
                </div>
                {selectedLens.type !== "zero-power" ? (
                  <div className="rounded-xl bg-surface p-3 text-xs text-ink-soft">
                    {rxMode === "manual"
                      ? `OD (R): ${rx.right.sph}/${rx.right.cyl}×${rx.right.axis} · OS (L): ${rx.left.sph}/${rx.left.cyl}×${rx.left.axis} · PD ${rx.pd}mm`
                      : rxMode === "upload-later"
                        ? "Prescription photo will be sent on WhatsApp"
                        : "Prescription will be emailed after checkout"}
                  </div>
                ) : (
                  <div className="rounded-xl bg-surface p-3 text-xs text-ink-soft">
                    Zero Power Blue-Cut Anti-Glare — ready for immediate fitting
                  </div>
                )}
                <div className="flex justify-between border-t border-line pt-3 text-base font-bold">
                  <span>Total (incl. GST)</span>
                  <span className="tabular-nums">{formatINR(totalPrice)}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-2xl bg-gold/15 border border-gold/40 p-3.5 text-xs text-ink">
                <ShieldCheck className="h-4 w-4 shrink-0 text-gold-deep mt-0.5" />
                <p>
                  Every prescription order is double-checked by a qualified
                  optometrist before edging. <strong>Free remake</strong> if any
                  power issue arises.
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Sticky Footer */}
        {step === 4 && selectedLens ? (
          <div className="border-t border-line bg-white p-4">
            <Button
              variant="accent"
              size="lg"
              className="w-full"
              onClick={() => {
                onConfirm({
                  option: selectedLens,
                  prescription:
                    selectedLens.type === "zero-power"
                      ? undefined
                      : rxMode === "manual"
                        ? rx
                        : rxMode,
                });
                onClose();
                setStep(1);
              }}
            >
              Add Frame + Lens to Cart · {formatINR(totalPrice)}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
