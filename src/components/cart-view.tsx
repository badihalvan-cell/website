"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Truck,
  Palette,
  ShieldCheck,
  RotateCcw,
  Lock,
} from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { Button } from "./ui/button";
import { formatPrice } from "@/lib/utils";

export function CartView({
  shippingFee,
  freeThreshold,
}: {
  shippingFee: number;
  freeThreshold: number;
}) {
  const { items, setQty, remove } = useCart();
  const subtotal = useCart((s) => s.subtotal());
  const count = useCart((s) => s.count());
  const shipping = subtotal >= freeThreshold || subtotal === 0 ? 0 : shippingFee;
  const total = subtotal + shipping;
  const remaining = Math.max(0, freeThreshold - subtotal);
  const progress = Math.min(100, (subtotal / freeThreshold) * 100);

  if (items.length === 0) {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-border bg-background-2 px-6 py-16 text-center">
        <div className="relative z-10 max-w-md mx-auto">
          <span className="grid place-items-center size-16 rounded-2xl bg-primary/10 text-primary mx-auto mb-5">
            <ShoppingBag className="size-8" />
          </span>
          <h2 className="font-display text-4xl">Sepetin şimdilik boş</h2>
          <p className="text-muted mt-2 mb-7">
            Hazır tasarımlara göz at ya da kendi kılıfını sıfırdan yarat. İkisi de 48 saatte kapında.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/urunler">
              <Button size="lg">
                Kılıfları Keşfet <ArrowRight className="size-4" />
              </Button>
            </Link>
            <Link href="/kendi-kilifini-yap">
              <Button size="lg" variant="secondary">
                <Palette className="size-4" /> Kendi Kılıfını Yap
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
      {/* items */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted">
            <span className="font-semibold text-foreground">{count}</span> ürün sepetinde
          </p>
          <Link href="/urunler" className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1">
            Alışverişe devam <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <motion.li
                key={item.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -32 }}
                className="flex gap-4 rounded-2xl border border-border bg-foreground/[0.02] p-3"
              >
                <Link
                  href="/urunler"
                  className="relative size-28 rounded-xl overflow-hidden bg-background-2 shrink-0"
                >
                  {item.image && (
                    <Image src={item.image} alt={item.name} fill sizes="112px" className="object-cover" />
                  )}
                </Link>
                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold leading-snug line-clamp-2">{item.name}</h3>
                      {item.phoneModel && <p className="text-xs text-muted mt-1">{item.phoneModel}</p>}
                      <p className="text-xs text-muted mt-1">{formatPrice(item.price)} / adet</p>
                    </div>
                    <button
                      onClick={() => remove(item.id)}
                      className="grid place-items-center size-9 rounded-lg text-muted hover:text-danger hover:bg-danger/10 transition-colors cursor-pointer shrink-0"
                      aria-label={`${item.name} ürününü kaldır`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-auto pt-3">
                    <div className="flex items-center rounded-xl border border-border">
                      <button
                        onClick={() => setQty(item.id, item.qty - 1)}
                        className="grid place-items-center size-10 cursor-pointer hover:text-primary transition-colors"
                        aria-label="Adedi azalt"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold tabular-nums">{item.qty}</span>
                      <button
                        onClick={() => setQty(item.id, Math.min(item.maxStock ?? 99, item.qty + 1))}
                        className="grid place-items-center size-10 cursor-pointer hover:text-primary transition-colors"
                        aria-label="Adedi arttır"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                    <span className="font-bold text-lg tabular-nums text-primary">
                      {formatPrice(item.price * item.qty)}
                    </span>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      {/* summary */}
      <div className="lg:sticky lg:top-24 space-y-3">
        <div className="rounded-2xl border border-border bg-background-2 p-5">
          <h2 className="font-display text-2xl mb-4">Özet</h2>

          {shipping > 0 ? (
            <div className="mb-5">
              <p className="text-xs text-muted mb-2 inline-flex items-center gap-1.5">
                <Truck className="size-3.5 text-primary" />
                <span className="font-semibold text-foreground">{formatPrice(remaining)}</span> daha ekle, kargo
                bedava
              </p>
              <div className="h-2 rounded-full bg-foreground/10 overflow-hidden">
                <motion.div
                  className="h-full gradient-primary rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ type: "spring", stiffness: 120, damping: 20 }}
                />
              </div>
            </div>
          ) : (
            <p className="text-sm text-success mb-5 inline-flex items-center gap-1.5 font-medium">
              <Truck className="size-4" /> Ücretsiz kargo kazandın
            </p>
          )}

          <div className="space-y-2.5 text-sm">
            <Row label="Ara toplam" value={formatPrice(subtotal)} />
            <Row label="Kargo" value={shipping === 0 ? "Ücretsiz" : formatPrice(shipping)} />
            <div className="h-px bg-border my-1" />
            <div className="flex justify-between items-baseline">
              <span className="font-semibold text-base">Toplam</span>
              <span className="font-display text-3xl text-primary tabular-nums">{formatPrice(total)}</span>
            </div>
          </div>

          <Link href="/odeme" className="block mt-5">
            <Button size="lg" className="w-full">
              <Lock className="size-4" /> Ödemeye Geç
            </Button>
          </Link>
        </div>

        {/* trust */}
        <div className="rounded-2xl border border-border bg-foreground/[0.02] p-4 grid grid-cols-1 gap-2.5">
          {[
            { icon: ShieldCheck, t: "256-bit SSL ile güvenli ödeme" },
            { icon: RotateCcw, t: "14 gün koşulsuz iade hakkı" },
            { icon: Truck, t: "1-3 iş gününde hızlı kargo" },
          ].map((b) => (
            <div key={b.t} className="flex items-center gap-2.5 text-xs text-muted">
              <b.icon className="size-4 text-primary shrink-0" />
              {b.t}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted">{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  );
}
