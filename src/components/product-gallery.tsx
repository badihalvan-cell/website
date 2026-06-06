"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const imgs = images.length ? images : ["/cases/matte-black-kilif.svg"];

  return (
    <div>
      <motion.div
        key={active}
        initial={{ opacity: 0, rotateY: -12 }}
        animate={{ opacity: 1, rotateY: 0 }}
        transition={{ duration: 0.4 }}
        className="relative aspect-[3/4] glass rounded-3xl overflow-hidden"
        style={{ transformPerspective: 1000 }}
      >
        <Image src={imgs[active]} alt={name} fill className="object-cover" priority />
      </motion.div>
      {imgs.length > 1 && (
        <div className="flex gap-3 mt-3">
          {imgs.map((src, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`relative size-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                active === i ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={src} alt={`${name} ${i + 1}`} fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
