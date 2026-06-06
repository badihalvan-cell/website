"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ShoppingBag, Check, Minus, Plus, Truck, ShieldCheck, Smartphone } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { useToast } from "./toaster";
import { Button } from "./ui/button";
import { StarRating } from "./ui/star-rating";
import { PhoneMockup } from "./phone-mockup";
import { phoneSpec } from "@/lib/phone-frames";
import { formatPrice } from "@/lib/utils";
import type { ProductView } from "@/lib/types";

export function DesignProductView({
  product,
  designUrl,
  baseColor,
  description,
  categoryName,
}: {
  product: ProductView;
  designUrl: string;
  baseColor: string;
  description: string;
  categoryName?: string | null;
}) {
  const add = useCart((s) => s.add);
  const push = useToast((s) => s.push);
  const models = product.phoneModels.length ? product.phoneModels : ["iPhone 15 Pro Max"];
  const [model, setModel] = useState(models[0]);
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  const outOfStock = product.stock <= 0;
  const spec = phoneSpec(model);

  function handleAdd() {
    if (outOfStock) return;
    add(
      {
        id: `${product.id}::${model}`,
        productId: product.id,
        customDesignId: null,
        name: `${product.name} — ${model}`,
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
    <div className="grid lg:grid-cols-2 gap-10">
      {/* live model-aware mockup */}
      <div>
        <div className="relative rounded-3xl overflow-hidden border border-border">
          <motion.div
            key={model}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <PhoneMockup
              designSrc={designUrl}
              model={model}
              baseColor={baseColor}
              className="w-full aspect-[4/5]"
            />
          </motion.div>
          <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur text-white text-xs font-medium">
            <Smartphone className="size-3.5" /> {model}
          </span>
        </div>
        <p className="text-xs text-muted mt-3 text-center">
          Önizleme seçtiğin modeli yansıtır · {spec.label}. Baskı tasarımın {model} gövdesine
          hassas kesimle uygulanır.
        </p>
      </div>

      {/* buy box */}
      <div>
        {categoryName && (
          <span className="inline-block px-2.5 py-1 rounded-full border border-border text-xs font-semibold text-primary mb-3">
            {categoryName}
          </span>
        )}
        <h1 className="font-display text-[clamp(34px,5vw,56px)] leading-[0.95]">{product.name}</h1>

        <div className="flex items-center gap-2 mt-3">
          <StarRating value={product.ratingAvg} size={18} />
          <span className="text-sm text-muted">
            {product.ratingAvg.toFixed(1)} · {product.ratingCount} değerlendirme
          </span>
        </div>

        <p className="text-3xl font-extrabold text-primary mt-4 tabular-nums">{formatPrice(product.price)}</p>
        <p className="text-muted mt-4 leading-relaxed">{description}</p>

        <div className="my-6 h-px bg-border" />

        {/* model selector — drives the live mockup */}
        <div className="mb-5">
          <label className="text-sm font-semibold mb-2 flex items-center gap-2">
            <Smartphone className="size-4 text-primary" /> Telefon modelini seç
            <span className="text-xs text-muted font-normal">(önizleme anında güncellenir)</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {models.map((m) => (
              <button
                key={m}
                onClick={() => setModel(m)}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer border ${
                  model === m
                    ? "gradient-primary text-primary-fg border-transparent"
                    : "border-border hover:border-primary/40"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* qty + add */}
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-xl border border-border">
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
              <span className="inline-flex items-center gap-2">
                <Check className="size-5" /> Sepete Eklendi
              </span>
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
          <p className="text-sm text-warning font-medium mt-4">⚡ Acele et! Son {product.stock} adet kaldı.</p>
        )}

        <div className="grid grid-cols-2 gap-3 mt-6">
          <div className="rounded-xl border border-border bg-foreground/[0.02] p-3 flex items-center gap-2.5">
            <Truck className="size-5 text-primary shrink-0" />
            <p className="text-xs">
              <span className="font-semibold block">Hızlı Kargo</span>1-3 iş günü
            </p>
          </div>
          <div className="rounded-xl border border-border bg-foreground/[0.02] p-3 flex items-center gap-2.5">
            <ShieldCheck className="size-5 text-primary shrink-0" />
            <p className="text-xs">
              <span className="font-semibold block">Güvenli</span>14 gün iade
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
