"use client";

import { useId } from "react";
import Image from "next/image";
import { buildPhoneSvg } from "@/lib/case-mockup";
import { cn } from "@/lib/utils";

const SCENES = [
  "/images/marakesh.jpg",
  "/images/vcc.jpg",
  "/images/vc.jpg",
  "/images/deniz_mockup.jpg",
  "/images/f.jpg",
  "/images/bb.jpg",
  "/images/melting-heart.jpg",
];

function pickScene(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return SCENES[h % SCENES.length];
}

/**
 * Live, model-aware iPhone mockup composited over a real (blurred) photo scene,
 * so it reads like a real desk/environment rather than a flat panel.
 */
export function PhoneMockup({
  designSrc,
  model,
  baseColor = "#111827",
  backdrop,
  className,
}: {
  designSrc: string;
  model: string;
  baseColor?: string;
  backdrop?: string;
  className?: string;
}) {
  const id = "lm" + useId().replace(/:/g, "");
  const scene = backdrop ?? pickScene(model + designSrc);
  const svg = buildPhoneSvg(designSrc, baseColor, model, { scene: false, id });

  return (
    <div className={cn("relative overflow-hidden bg-[#0b1020]", className)}>
      {/* real-photo environment (blurred for depth of field) */}
      <Image
        src={scene}
        alt=""
        fill
        sizes="(max-width:1024px) 100vw, 600px"
        className="object-cover scale-125 blur-2xl opacity-60"
        aria-hidden
      />
      <div className="absolute inset-0 bg-[#0b1020]/45" aria-hidden />
      {/* soft top light */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(60% 45% at 50% 8%, rgba(255,255,255,0.10), transparent 70%)",
        }}
        aria-hidden
      />
      {/* phone (transparent-bg SVG) sits on the scene with its baked contact shadow */}
      <div
        className="relative h-full w-full grid place-items-center p-3 [&_svg]:h-full [&_svg]:w-auto [&_svg]:max-w-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
}
