"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Check, Minus, Plus, AlertTriangle } from "lucide-react";
import { useToast } from "@/components/toaster";
import { formatPrice } from "@/lib/utils";

type Row = { id: string; name: string; image: string; price: number; stock: number };

export function StockManager({ products }: { products: Row[] }) {
  const router = useRouter();
  const push = useToast((s) => s.push);
  const [draft, setDraft] = useState<Record<string, number>>(
    Object.fromEntries(products.map((p) => [p.id, p.stock]))
  );
  const [savingId, setSavingId] = useState<string | null>(null);

  async function save(id: string) {
    setSavingId(id);
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: draft[id] }),
    });
    setSavingId(null);
    if (res.ok) {
      push("Stok güncellendi");
      router.refresh();
    } else {
      push("Güncellenemedi", "error");
    }
  }

  const lowCount = products.filter((p) => p.stock <= 5).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-extrabold">Stok Yönetimi</h1>
          <p className="text-muted text-sm">{products.length} ürün</p>
        </div>
        {lowCount > 0 && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass text-sm text-warning font-medium">
            <AlertTriangle className="size-4" /> {lowCount} ürün düşük stok
          </span>
        )}
      </div>

      <div className="glass rounded-2xl overflow-hidden divide-y divide-[var(--border)]">
        {products.map((p) => {
          const changed = draft[p.id] !== p.stock;
          const low = draft[p.id] <= 5;
          return (
            <div key={p.id} className="flex items-center gap-3 p-3">
              <div className="relative size-12 rounded-xl overflow-hidden bg-background-2 shrink-0">
                {p.image && <Image src={p.image} alt={p.name} fill className="object-cover" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{p.name}</p>
                <p className="text-xs text-muted">{formatPrice(p.price)}</p>
              </div>
              {low && <AlertTriangle className="size-4 text-warning shrink-0" />}
              <div className="flex items-center glass rounded-xl shrink-0">
                <button
                  onClick={() => setDraft((d) => ({ ...d, [p.id]: Math.max(0, d[p.id] - 1) }))}
                  className="grid place-items-center size-9 cursor-pointer hover:text-primary"
                  aria-label="Azalt"
                >
                  <Minus className="size-3.5" />
                </button>
                <input
                  type="number"
                  value={draft[p.id]}
                  onChange={(e) => setDraft((d) => ({ ...d, [p.id]: Math.max(0, +e.target.value) }))}
                  className="w-14 text-center bg-transparent text-sm font-bold tabular-nums focus:outline-none"
                />
                <button
                  onClick={() => setDraft((d) => ({ ...d, [p.id]: d[p.id] + 1 }))}
                  className="grid place-items-center size-9 cursor-pointer hover:text-primary"
                  aria-label="Arttır"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
              <button
                onClick={() => save(p.id)}
                disabled={!changed || savingId === p.id}
                className="grid place-items-center size-9 rounded-xl gradient-primary text-white shrink-0 disabled:opacity-30 cursor-pointer disabled:cursor-default transition-opacity"
                aria-label="Kaydet"
              >
                <Check className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
