"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ShoppingBag, Check, Minus, Plus, Truck, ShieldCheck } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { useToast } from "./toaster";
import { Button } from "./ui/button";
import type { ProductView } from "@/lib/types";

export function AddToCartPanel({ product }: { product: ProductView }) {
  const add = useCart((s) => s.add);
  const push = useToast((s) => s.push);
  const [model, setModel] = useState(product.phoneModels[0] ?? "");
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  const outOfStock = product.stock <= 0;

  function handleAdd() {
    if (outOfStock) return;
    add(
      {
        id: `${product.id}::${model}`,
        productId: product.id,
        customDesignId: null,
        name: product.name,
        price: product.price,
        image: product.images[0] ?? "",
        phoneModel: model,
        maxStock: product.stock,
      },
      qty
    );
    push(`${product.name} (${model}) sepete eklendi`);
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  }

  return (
    <div className="space-y-5">
      {/* model select */}
      <div>
        <label className="text-sm font-semibold block mb-2">Telefon Modeli</label>
        <div className="flex flex-wrap gap-2">
          {product.phoneModels.map((m) => (
            <button
              key={m}
              onClick={() => setModel(m)}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer border ${
                model === m
                  ? "gradient-primary text-white border-transparent"
                  : "glass border-border hover:border-primary/40"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* qty + add */}
      <div className="flex items-center gap-3">
        <div className="flex items-center glass rounded-xl">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="grid place-items-center size-11 cursor-pointer hover:text-primary transition-colors"
            aria-label="Azalt"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-8 text-center font-bold tabular-nums">{qty}</span>
          <button
            onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
            className="grid place-items-center size-11 cursor-pointer hover:text-primary transition-colors"
            aria-label="Arttır"
          >
            <Plus className="size-4" />
          </button>
        </div>

        <Button onClick={handleAdd} size="lg" className="flex-1" disabled={outOfStock}>
          {done ? (
            <motion.span
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center gap-2"
            >
              <Check className="size-5" /> Sepete Eklendi
            </motion.span>
          ) : outOfStock ? (
            "Stokta Yok"
          ) : (
            <>
              <ShoppingBag className="size-5" /> Sepete Ekle
            </>
          )}
        </Button>
      </div>

      {!outOfStock && product.stock <= 5 && (
        <p className="text-sm text-warning font-medium">⚡ Acele et! Son {product.stock} adet kaldı.</p>
      )}

      {/* trust */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <div className="glass rounded-xl p-3 flex items-center gap-2.5">
          <Truck className="size-5 text-primary shrink-0" />
          <p className="text-xs">
            <span className="font-semibold block">Hızlı Kargo</span>1-3 iş günü
          </p>
        </div>
        <div className="glass rounded-xl p-3 flex items-center gap-2.5">
          <ShieldCheck className="size-5 text-primary shrink-0" />
          <p className="text-xs">
            <span className="font-semibold block">Güvenli</span>14 gün iade
          </p>
        </div>
      </div>
    </div>
  );
}
