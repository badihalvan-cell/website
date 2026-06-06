"use client";

import { motion } from "framer-motion";

const CASES = [
  { c1: "#7C3AED", c2: "#22D3EE" },
  { c1: "#F472B6", c2: "#8B5CF6" },
  { c1: "#0EA5E9", c2: "#22D3EE" },
  { c1: "#FB7185", c2: "#FBBF24" },
  { c1: "#34D399", c2: "#A7F3D0" },
];

function PhoneCase({ c1, c2 }: { c1: string; c2: string }) {
  return (
    <div
      className="relative w-[150px] h-[300px] rounded-[2.2rem] shadow-2xl border border-white/20"
      style={{
        background: `linear-gradient(140deg, ${c1}, ${c2})`,
        boxShadow: `0 30px 60px -20px ${c1}aa`,
      }}
    >
      <div
        className="absolute inset-0 rounded-[2.2rem]"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.35), rgba(255,255,255,0.04) 45%, rgba(0,0,0,0.12))",
        }}
      />
      {/* camera island */}
      <div className="absolute top-3 left-3 w-12 h-12 rounded-2xl bg-black/25 backdrop-blur grid grid-cols-2 gap-1 p-1.5">
        <span className="rounded-full bg-black/50 border border-white/20" />
        <span className="rounded-full bg-black/50 border border-white/20" />
        <span className="rounded-full bg-black/50 border border-white/20" />
        <span className="rounded-full bg-white/20" />
      </div>
      {/* side buttons */}
      <span className="absolute -left-1 top-16 w-1 h-10 rounded-full bg-white/30" />
      <span className="absolute -right-1 top-24 w-1 h-14 rounded-full bg-white/30" />
    </div>
  );
}

export function HeroShowcase() {
  return (
    <div
      className="relative h-[360px] sm:h-[440px] grid place-items-center"
      style={{ perspective: "1200px" }}
    >
      {/* glow */}
      <div className="absolute size-64 sm:size-80 rounded-full gradient-primary opacity-30 blur-3xl" />

      <motion.div
        className="relative"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
      >
        {CASES.map((c, i) => {
          const angle = (360 / CASES.length) * i;
          return (
            <div
              key={i}
              className="absolute left-1/2 top-1/2"
              style={{
                transform: `translate(-50%,-50%) rotateY(${angle}deg) translateZ(230px)`,
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
              }}
            >
              <PhoneCase {...c} />
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
