"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
import { ArrowRight } from "lucide-react";

type Slide = {
  eyebrow: string;
  title: string[];
  text: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  main: string;
  alt: string;
  glow: string;
  gradient: string;
  floats: string[];
};

const SLIDES: Slide[] = [
  {
    eyebrow: "Fotoğraf Baskı",
    title: ["SENİN ANIN", "KILIFINDA"],
    text: "En sevdiğin fotoğrafı, kolajını ya da tasarımını yükle; biz onu solmayan canlı renklerle premium iPhone kılıfına bastıralım. Her kılıf tamamen sana özel.",
    primary: { label: "Tasarlamaya Başla", href: "/kendi-kilifini-yap" },
    secondary: { label: "Kılıfları Gör", href: "/urunler" },
    main: "/images/deniz_mockup.jpg",
    alt: "CHILL kolaj tasarımlı özel iPhone kılıfı",
    glow: "radial-gradient(circle,#3aa0ff,#7e5bff)",
    gradient: "radial-gradient(100% 90% at 75% 12%, #1c2b5e 0%, #15123a 38%, #0d0a1e 75%)",
    floats: ["/images/vcc.jpg", "/images/f.jpg", "/images/melting-heart.jpg"],
  },
  {
    eyebrow: "Desen Koleksiyonu",
    title: ["DESENLERLE", "PARLA"],
    text: "Etnik dokulardan modern geometriye yüzlerce hazır desen seni bekliyor. Marakeş esintili zengin motifler ya da minimal çizgiler — tarzını kılıfına taşı.",
    primary: { label: "Desenleri Keşfet", href: "/urunler" },
    secondary: { label: "Kendin Tasarla", href: "/kendi-kilifini-yap" },
    main: "/images/marakesh.jpg",
    alt: "Marakeş desenli kırmızı iPhone kılıfı",
    glow: "radial-gradient(circle,#ff5e62,#c1121f)",
    gradient: "radial-gradient(100% 90% at 70% 14%, #5e1c24 0%, #341022 40%, #0d0a1e 78%)",
    floats: ["/images/vc.jpg", "/images/deniz_mockup.jpg", "/images/vcc.jpg"],
  },
  {
    eyebrow: "Pop Art & Sokak",
    title: ["SOKAK", "RUHU"],
    text: "Cesur renkler, eğlenceli karakterler ve dikkat çeken grafikler. Kalabalıktan sıyrılmak isteyenler için enerjik pop-art baskılı kılıflar.",
    primary: { label: "Pop Art Serisi", href: "/urunler" },
    secondary: { label: "Kendin Tasarla", href: "/kendi-kilifini-yap" },
    main: "/images/bb.jpg",
    alt: "Neon yeşil uzaylı desenli iPhone kılıfı",
    glow: "radial-gradient(circle,#9bff3c,#7e5bff)",
    gradient: "radial-gradient(100% 90% at 72% 13%, #244d1c 0%, #1c1640 42%, #0d0a1e 78%)",
    floats: ["/images/melting-heart.jpg", "/images/f.jpg", "/images/marakesh.jpg"],
  },
  {
    eyebrow: "Retro & Sanat",
    title: ["RETRO", "VİBE"],
    text: "Damalı zeminler, eriyen kalpler ve nostaljik sanat. 90'ların ruhunu yansıtan retro tasarımlarla telefonun bir sanat eserine dönüşsün.",
    primary: { label: "Tasarlamaya Başla", href: "/kendi-kilifini-yap" },
    secondary: { label: "Kılıfları Gör", href: "/urunler" },
    main: "/images/melting-heart.jpg",
    alt: "Eriyen kalp ve dama desenli iPhone kılıfı",
    glow: "radial-gradient(circle,#ffcb45,#ff7eb6)",
    gradient: "radial-gradient(100% 90% at 72% 13%, #5e4a14 0%, #3a1230 42%, #0d0a1e 78%)",
    floats: ["/images/bb.jpg", "/images/vc.jpg", "/images/deniz_mockup.jpg"],
  },
];

const DURATION = 6000;
const FLOAT_POS = [
  "top-[6%] left-[2%]",
  "bottom-[10%] left-[6%]",
  "top-[10%] right-[2%]",
];

export function HomeHero() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setCurrent((c) => (c + 1) % SLIDES.length), DURATION);
    return () => clearInterval(t);
  }, [current]);

  const s = SLIDES[current];

  // ---- Magnetic hero: pointer-reactive 3D tilt + parallax + cursor-tracked mesh ----
  const reduce = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  // normalized pointer in [-0.5, 0.5]
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 140, damping: 18, mass: 0.6 };
  const sx = useSpring(px, spring);
  const sy = useSpring(py, spring);
  // maximalist tilt amplitudes
  const rotateY = useTransform(sx, [-0.5, 0.5], [26, -26]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [-20, 20]);
  const glowX = useTransform(sx, [-0.5, 0.5], [-40, 40]);
  const glowY = useTransform(sy, [-0.5, 0.5], [-30, 30]);
  const sheenOpacity = useTransform(sx, [-0.5, 0.5], [0.15, 0.6]);

  function handlePointer(e: React.PointerEvent) {
    if (reduce || e.pointerType === "touch") return;
    const el = heroRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width; // 0..1
    const ny = (e.clientY - r.top) / r.height;
    px.set(nx - 0.5);
    py.set(ny - 0.5);
    // feed the reactive mesh glow (smoothed via @property transition in CSS)
    el.style.setProperty("--px", `${nx * 100}%`);
    el.style.setProperty("--py", `${ny * 100}%`);
  }
  function resetPointer() {
    px.set(0);
    py.set(0);
    const el = heroRef.current;
    if (el) {
      el.style.setProperty("--px", "50%");
      el.style.setProperty("--py", "32%");
    }
  }

  return (
    <div>
      {/* ===== HERO ===== */}
      {/* `dark` makes the hero a permanent dark island: its gradient bg is always
          dark, so theme tokens (foreground/primary/muted) must resolve to their
          dark-on values in BOTH light and dark site themes. */}
      <section
        ref={heroRef}
        onPointerMove={handlePointer}
        onPointerLeave={resetPointer}
        className="hero-stage dark text-foreground relative overflow-hidden min-h-[100svh] flex items-center"
      >
        {/* crossfading gradient backgrounds */}
        {SLIDES.map((sl, i) => (
          <div
            key={i}
            aria-hidden
            className="absolute inset-0 -z-10 transition-opacity duration-[1100ms] ease-out"
            style={{ background: sl.gradient, opacity: current === i ? 1 : 0 }}
          />
        ))}
        {/* cursor-tracked reactive mesh glow (eased via @property in globals.css) */}
        <div className="hero-mesh absolute inset-0 -z-10 pointer-events-none" aria-hidden />
        {/* slow ambient drift (disabled under reduced-motion) */}
        <div className="hero-drift absolute inset-0 -z-10 pointer-events-none" aria-hidden />
        <div className="absolute inset-0 -z-10 pointer-events-none bg-[radial-gradient(120%_90%_at_50%_0%,transparent_55%,rgba(0,0,0,0.55)_100%)]" />

        <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 pt-28 pb-24 lg:pt-32">
          <div className="grid lg:grid-cols-[1.05fr_1fr] gap-10 items-center">
            {/* copy */}
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                initial="hidden"
                animate="show"
                exit={{ opacity: 0, transition: { duration: 0.25 } }}
                variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } } }}
                className="text-center lg:text-left order-2 lg:order-1"
              >
                <motion.span
                  variants={fade}
                  className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-primary px-4 py-2 rounded-full border border-primary/35 bg-primary/10 mb-6"
                >
                  ● {s.eyebrow}
                </motion.span>
                <motion.h1
                  variants={fade}
                  className="font-display text-[clamp(52px,8vw,92px)] leading-[0.9] tracking-[0.005em] mb-5 text-balance"
                >
                  {s.title[0]}
                  <span className="block text-primary">{s.title[1]}</span>
                </motion.h1>
                <motion.p
                  variants={fade}
                  className="text-[clamp(15px,1.4vw,17px)] font-light leading-relaxed text-muted max-w-md mx-auto lg:mx-0 mb-8"
                >
                  {s.text}
                </motion.p>
                <motion.div variants={fade} className="flex flex-wrap gap-3 justify-center lg:justify-start">
                  <Link
                    href={s.primary.href}
                    className="inline-flex items-center gap-2 font-semibold text-sm px-7 py-3.5 rounded-full gradient-primary text-primary-fg shadow-lg shadow-primary/30 hover:-translate-y-0.5 transition-transform"
                  >
                    {s.primary.label} <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href={s.secondary.href}
                    className="inline-flex items-center gap-2 font-semibold text-sm px-7 py-3.5 rounded-full glass hover:bg-foreground/10 transition-colors"
                  >
                    {s.secondary.label}
                  </Link>
                </motion.div>
              </motion.div>
            </AnimatePresence>

            {/* visual — magnetic 3D stage */}
            <div
              className="relative h-[46vh] lg:h-[min(72vh,600px)] flex items-center justify-center order-1 lg:order-2"
              style={{ perspective: 1100 }}
            >
              {/* glow follows the case tilt for parallax depth */}
              <motion.div
                className="absolute w-[72%] h-[72%] rounded-full blur-[80px] opacity-60"
                style={{ background: s.glow, x: glowX, y: glowY }}
              />

              {/* tilt wrapper (pointer-driven), entrance morph inside */}
              <motion.div
                className="relative z-10 w-[clamp(220px,26vw,320px)] aspect-[3/4] will-change-transform"
                style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current}
                    initial={{ opacity: 0, y: 44, scale: 0.9, filter: "blur(8px)" }}
                    animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, scale: 0.94, filter: "blur(6px)", transition: { duration: 0.28 } }}
                    transition={{ type: "spring", stiffness: 95, damping: 15 }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={s.main}
                      alt={s.alt}
                      fill
                      priority
                      sizes="(max-width:1024px) 60vw, 320px"
                      className="object-cover rounded-[2rem] shadow-[0_50px_90px_-30px_rgba(0,0,0,0.8)] ring-1 ring-white/15"
                    />
                    {/* specular sheen that shifts with tilt */}
                    <motion.div
                      aria-hidden
                      className="absolute inset-0 rounded-[2rem] mix-blend-overlay pointer-events-none"
                      style={{
                        backgroundImage:
                          "linear-gradient(105deg, rgba(255,255,255,0.55), rgba(255,255,255,0) 40%)",
                        opacity: sheenOpacity,
                      }}
                    />
                  </motion.div>
                </AnimatePresence>
              </motion.div>

              {/* floating thumbnails — parallax to cursor + ambient bob */}
              {s.floats.map((src, i) => {
                const depth = [70, 46, 90][i] ?? 60;
                return (
                  <FloatThumb
                    key={`${current}-${i}`}
                    src={src}
                    index={i}
                    depth={depth}
                    sx={sx}
                    sy={sy}
                    reduce={!!reduce}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* dots */}
        <div className="absolute bottom-9 left-1/2 -translate-x-1/2 flex gap-3 z-20">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              aria-label={`Slayt ${i + 1}`}
              className="h-1 w-10 rounded-full overflow-hidden bg-white/20 cursor-pointer"
            >
              {current === i && (
                <motion.span
                  className="block h-full gradient-primary origin-left"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: DURATION / 1000, ease: "linear" }}
                />
              )}
            </button>
          ))}
        </div>
      </section>

    </div>
  );
}

const fade = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

function FloatThumb({
  src,
  index,
  depth,
  sx,
  sy,
  reduce,
}: {
  src: string;
  index: number;
  depth: number;
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  reduce: boolean;
}) {
  // parallax toward the cursor; nearer layers (bigger depth) move more
  const x = useTransform(sx, [-0.5, 0.5], [-depth, depth]);
  const y = useTransform(sy, [-0.5, 0.5], [-depth, depth]);

  return (
    <motion.div
      style={reduce ? undefined : { x, y }}
      className={`absolute z-20 w-[clamp(74px,9vw,118px)] aspect-[3/4] hidden sm:block will-change-transform ${FLOAT_POS[index]}`}
    >
      <motion.div
        className="relative w-full h-full"
        initial={{ opacity: 0, y: 26, scale: 0.85 }}
        animate={
          reduce
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 1, y: [0, index === 1 ? 16 : -18, 0], scale: 1 }
        }
        transition={{
          opacity: { delay: 0.5 + index * 0.15, duration: 0.6 },
          scale: { delay: 0.5 + index * 0.15, duration: 0.6 },
          y: reduce
            ? { delay: 0.5 + index * 0.15, duration: 0.6 }
            : { delay: 1.4, duration: 6 + index, repeat: Infinity, ease: "easeInOut" },
        }}
      >
        <Image
          src={src}
          alt=""
          fill
          sizes="120px"
          className="object-cover rounded-2xl shadow-[0_24px_44px_-16px_rgba(0,0,0,0.75)] ring-1 ring-white/15"
        />
      </motion.div>
    </motion.div>
  );
}
