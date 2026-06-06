"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { X, Sparkles } from "lucide-react";
import { Button } from "./ui/button";

export function PopupAd({
  id,
  title,
  text,
  imageUrl,
  linkUrl,
  linkLabel,
}: {
  id: string;
  title: string;
  text: string;
  imageUrl?: string | null;
  linkUrl?: string | null;
  linkLabel: string;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const key = `kilifim-popup-${id}`;
    const seen = sessionStorage.getItem(key);
    if (!seen) {
      const t = setTimeout(() => setShow(true), 1600);
      return () => clearTimeout(t);
    }
  }, [id]);

  function close() {
    sessionStorage.setItem(`kilifim-popup-${id}`, "1");
    setShow(false);
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[150] grid place-items-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
            onClick={close}
            aria-hidden
          />
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            className="relative glass-strong rounded-3xl overflow-hidden w-full max-w-md shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <button
              onClick={close}
              className="absolute top-3 right-3 z-10 grid place-items-center size-9 rounded-full glass hover:bg-foreground/10 transition-colors cursor-pointer"
              aria-label="Reklamı kapat"
            >
              <X className="size-4" />
            </button>

            <div className="h-36 gradient-primary relative grid place-items-center overflow-hidden">
              {imageUrl ? (
                <Image src={imageUrl} alt={title} fill className="object-cover" />
              ) : (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                  className="text-white/30"
                >
                  <Sparkles className="size-28" />
                </motion.div>
              )}
            </div>

            <div className="p-6 text-center">
              <h3 className="text-xl font-extrabold mb-2">{title}</h3>
              <p className="text-sm text-muted mb-5">{text}</p>
              {linkUrl && (
                <Link href={linkUrl} onClick={close}>
                  <Button size="lg" className="w-full">
                    {linkLabel}
                  </Button>
                </Link>
              )}
              <button
                onClick={close}
                className="mt-3 text-xs text-muted hover:text-foreground transition-colors cursor-pointer"
              >
                Şimdi değil, teşekkürler
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
