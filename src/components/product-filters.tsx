"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";

export function ProductFilters({
  categories,
  phoneModels,
}: {
  categories: { name: string; slug: string }[];
  phoneModels: string[];
}) {
  const router = useRouter();
  const params = useSearchParams();

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`/urunler?${next.toString()}`);
  }

  const selectCls =
    "h-10 px-3 rounded-xl glass text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="glass rounded-2xl p-3 flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-2 text-sm font-semibold px-2">
        <SlidersHorizontal className="size-4 text-primary" /> Filtrele
      </span>

      <select
        className={selectCls}
        value={params.get("kategori") ?? ""}
        onChange={(e) => update("kategori", e.target.value)}
        aria-label="Kategori"
      >
        <option value="">Tüm Kategoriler</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>

      <select
        className={selectCls}
        value={params.get("model") ?? ""}
        onChange={(e) => update("model", e.target.value)}
        aria-label="Telefon modeli"
      >
        <option value="">Tüm Modeller</option>
        {phoneModels.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>

      <select
        className={`${selectCls} ml-auto`}
        value={params.get("sirala") ?? ""}
        onChange={(e) => update("sirala", e.target.value)}
        aria-label="Sırala"
      >
        <option value="">Önerilen</option>
        <option value="price-asc">Fiyat: Artan</option>
        <option value="price-desc">Fiyat: Azalan</option>
        <option value="rating">En Yüksek Puan</option>
      </select>
    </div>
  );
}
