"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ShoppingBag, Check } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart-store";
import { useToast } from "./toaster";
import { StarRating } from "./ui/star-rating";
import { formatPrice } from "@/lib/utils";
import type { ProductView } from "@/lib/types";

export function ProductCard({ product, index = 0 }: { product: ProductView; index?: number }) {
  const add = useCart((s) => s.add);
  const push = useToast((s) => s.push);
  const [added, setAdded] = useState(false);
  const outOfStock = product.stock <= 0;

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    if (outOfStock) return;
    add({
      id: product.id,
      productId: product.id,
      customDesignId: null,
      name: product.name,
      price: product.price,
      image: product.images[0] ?? "",
      maxStock: product.stock,
    });
    push(`${product.name} sepete eklendi`);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.3) }}
    >
      <Link href={`/urun/${product.slug}`} className="group block glass rounded-3xl overflow-hidden card-hover">
        {/* image */}
        <div className="relative aspect-[3/4] bg-background-2 overflow-hidden">
          {product.featured && (
            <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-[11px] font-bold gradient-primary text-white shadow">
              Öne Çıkan
            </span>
          )}
          {outOfStock && (
            <span className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full text-[11px] font-bold bg-danger text-white">
              Tükendi
            </span>
          )}
          <motion.div
            className="absolute inset-0"
            whileHover={{ rotateY: 18, scale: 1.06 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
            style={{ transformPerspective: 800 }}
          >
            {product.images[0] && (
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                sizes="(max-width:768px) 50vw, 25vw"
                className="object-cover"
              />
            )}
          </motion.div>

          {/* quick add */}
          <button
            onClick={handleAdd}
            disabled={outOfStock}
            className="absolute bottom-3 right-3 grid place-items-center size-11 rounded-2xl glass-strong text-foreground shadow-lg opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-200 cursor-pointer disabled:opacity-30 hover:text-primary"
            aria-label="Sepete ekle"
          >
            {added ? <Check className="size-5 text-success" /> : <ShoppingBag className="size-5" />}
          </button>
        </div>

        {/* body */}
        <div className="p-4">
          <div className="flex items-center gap-1.5 mb-1.5">
            <StarRating value={product.ratingAvg} size={13} />
            <span className="text-xs text-muted">({product.ratingCount})</span>
          </div>
          <h3 className="font-semibold text-sm leading-snug line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <p className="text-xs text-muted mt-0.5 line-clamp-1">
            {product.phoneModels.slice(0, 2).join(", ")}
            {product.phoneModels.length > 2 ? " +" : ""}
          </p>
          <div className="mt-2.5 flex items-center justify-between">
            <span className="text-lg font-extrabold gradient-text">{formatPrice(product.price)}</span>
            {!outOfStock && product.stock <= 5 && (
              <span className="text-[11px] text-warning font-medium">Son {product.stock} adet</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
