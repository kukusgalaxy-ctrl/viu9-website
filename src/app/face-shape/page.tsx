"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, RotateCcw, Sparkles } from "lucide-react";
import type { FaceShape, FrameShape } from "@/lib/types";
import { getRecommendationsForFace } from "@/lib/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { FrameOverlaySvg } from "@/components/product/ProductVisual";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/format";

const QUESTIONS = [
  {
    q: "How would you describe the widest part of your face?",
    options: [
      { label: "Cheekbones — almost equal width & length", scores: { round: 2 } },
      { label: "Forehead wider, tapering chin", scores: { heart: 2 } },
      { label: "Forehead, cheeks & jaw nearly equal width", scores: { square: 2, oval: 1 } },
      { label: "Longer face length than width", scores: { oblong: 2, oval: 1 } },
    ],
  },
  {
    q: "What best describes your jawline?",
    options: [
      { label: "Soft & curved", scores: { round: 2, oval: 1 } },
      { label: "Sharp & angular", scores: { square: 2 } },
      { label: "Narrow / pointed chin", scores: { heart: 2 } },
      { label: "Gently rounded & balanced", scores: { oval: 2, oblong: 1 } },
    ],
  },
  {
    q: "Which sunglasses style usually feels best?",
    options: [
      { label: "Rectangles & Wayfarers", scores: { round: 2, oval: 1 } },
      { label: "Round & Aviator wire frames", scores: { square: 2, oblong: 1 } },
      { label: "Cat-Eye & Geometric shapes", scores: { heart: 2, oval: 1 } },
    ],
  },
];

const OVERLAY_SHAPES: { id: FrameShape; label: string; color: string }[] = [
  { id: "round", label: "Round Gold", color: "#BFA076" },
  { id: "rectangle", label: "Rect Ink", color: "#18212E" },
  { id: "cat-eye", label: "Cat-Eye Rose", color: "#D88D72" },
  { id: "aviator", label: "Aviator Gold", color: "#9C7E54" },
];

export default function FaceShapePage() {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Partial<Record<FaceShape, number>>>({});
  const [result, setResult] = useState<FaceShape | null>(null);

  // Camera preview state
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [camActive, setCamActive] = useState(false);
  const [camError, setCamError] = useState("");
  const [overlayShape, setOverlayShape] = useState(OVERLAY_SHAPES[0]);
  const [overlayY, setOverlayY] = useState(44);
  const [overlayScale, setOverlayScale] = useState(1);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCamActive(false);
  };

  useEffect(() => () => stopCamera(), []);

  const startCamera = async () => {
    setCamError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCamActive(true);
    } catch {
      setCamError(
        "Camera permission blocked or unavailable on this device. You can still use the 3-step quiz below."
      );
    }
  };

  const pickOption = (optionScores: Partial<Record<FaceShape, number>>) => {
    const nextScores = { ...scores };
    (Object.keys(optionScores) as FaceShape[]).forEach((k) => {
      nextScores[k] = (nextScores[k] ?? 0) + (optionScores[k] ?? 0);
    });
    setScores(nextScores);

    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      const best = (Object.entries(nextScores) as [FaceShape, number][]).sort(
        (a, b) => b[1] - a[1]
      )[0]?.[0] ?? "oval";
      setResult(best);
    }
  };

  const resetQuiz = () => {
    setStep(0);
    setScores({});
    setResult(null);
  };

  const recs = result ? getRecommendationsForFace(result, 4) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-2xl">
        <Badge tone="gold">Interactive Preview</Badge>
        <h1 className="mt-3 font-display text-3xl font-semibold text-ink sm:text-4xl">
          Face-Shape Finder &amp; Try-On Preview
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Answer 3 quick questions for matched silhouettes, or test shapes live
          over your camera. (Full 3D AR face-tracking arrives in our next phase.)
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Quiz */}
        <div className="lg:col-span-6 rounded-3xl border border-line bg-white p-6 sm:p-8 flex flex-col justify-between">
          {!result ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-gold-deep">
                <span>Question {step + 1} of {QUESTIONS.length}</span>
                <span>{Math.round(((step + 1) / QUESTIONS.length) * 100)}%</span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-ink">
                {QUESTIONS[step].q}
              </h2>
              <div className="space-y-2.5">
                {QUESTIONS[step].options.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => pickOption(opt.scores)}
                    className="w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-left text-sm font-medium text-ink hover:border-ink hover:bg-surface-warm transition-colors cursor-pointer"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold text-ink">
                <Sparkles className="h-3.5 w-3.5 text-gold-deep" />
                Matched Face Shape
              </div>
              <h2 className="font-display text-3xl font-semibold capitalize text-ink">
                {result} Face Shape
              </h2>
              <p className="text-sm text-muted">
                {result === "round" &&
                  "Sharp rectangular and wayfarer silhouettes add clean structure and balance soft cheekbones."}
                {result === "square" &&
                  "Round wire and curved aviator silhouettes soften strong jawlines effortlessly."}
                {result === "heart" &&
                  "Cat-eye, round, and geometric clear frames harmonize a broader forehead with a tapered chin."}
                {result === "oblong" &&
                  "Taller round, geometric, and aviator styles add balanced width to longer proportions."}
                {result === "oval" &&
                  "Lucky fit! Almost every silhouette works — explore geometric, wayfarer, and classic rectangles."}
              </p>
              <Button variant="outline" size="sm" onClick={resetQuiz}>
                <RotateCcw className="h-3.5 w-3.5" />
                Retake Quiz
              </Button>
            </div>
          )}
        </div>

        {/* Camera Overlay Preview */}
        <div className="lg:col-span-6 rounded-3xl border border-line bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">
                Quick Camera Overlay
              </h2>
              <p className="text-xs text-muted">
                Stays 100% inside your browser — nothing is uploaded
              </p>
            </div>
            {camActive ? (
              <Button variant="outline" size="sm" onClick={stopCamera}>
                <CameraOff className="h-4 w-4" /> Stop
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={startCamera}>
                <Camera className="h-4 w-4" /> Enable Camera
              </Button>
            )}
          </div>

          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-ink">
            <video
              ref={videoRef}
              playsInline
              muted
              className={cn(
                "h-full w-full object-cover -scale-x-100",
                camActive ? "opacity-100" : "opacity-0"
              )}
            />
            {!camActive ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white/75">
                <Camera className="h-8 w-8 text-gold mb-2" />
                <p className="text-sm font-medium">
                  Tap &ldquo;Enable Camera&rdquo; to preview frames live
                </p>
                {camError ? (
                  <p className="mt-2 max-w-sm text-xs text-accent">{camError}</p>
                ) : null}
              </div>
            ) : null}

            {/* Live vector frame overlay */}
            <div
              className="pointer-events-none absolute inset-x-0 flex justify-center"
              style={{
                top: `${overlayY}%`,
                transform: `translateY(-50%) scale(${overlayScale})`,
              }}
            >
              <FrameOverlaySvg
                shape={overlayShape.id}
                color={overlayShape.color}
                className="w-[58%] max-w-[320px] drop-shadow-md"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {OVERLAY_SHAPES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setOverlayShape(s)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium cursor-pointer",
                  overlayShape.id === s.id
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-surface text-ink"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs text-muted">
            <label className="space-y-1">
              <span>Vertical position</span>
              <input
                type="range"
                min={25}
                max={68}
                value={overlayY}
                onChange={(e) => setOverlayY(Number(e.target.value))}
                className="w-full accent-ink"
              />
            </label>
            <label className="space-y-1">
              <span>Frame size</span>
              <input
                type="range"
                min={0.7}
                max={1.35}
                step={0.05}
                value={overlayScale}
                onChange={(e) => setOverlayScale(Number(e.target.value))}
                className="w-full accent-ink"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      {recs.length > 0 ? (
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-semibold text-ink capitalize">
            Recommended frames for {result} faces
          </h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {recs.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
