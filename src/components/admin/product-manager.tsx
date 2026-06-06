"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X, Star, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toaster";
import { formatPrice } from "@/lib/utils";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  images: string[];
  phoneModels: string[];
  categoryId: string | null;
  featured: boolean;
  isActive: boolean;
};
type Category = { id: string; name: string };

const EMPTY: Product = {
  id: "",
  name: "",
  description: "",
  price: 199,
  stock: 10,
  images: [],
  phoneModels: [],
  categoryId: null,
  featured: false,
  isActive: true,
};

export function ProductManager({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const router = useRouter();
  const push = useToast((s) => s.push);
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(p: Product) {
    setSaving(true);
    const isNew = !p.id;
    const res = await fetch(isNew ? "/api/admin/products" : `/api/admin/products/${p.id}`, {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: p.name,
        description: p.description,
        price: p.price,
        stock: p.stock,
        categoryId: p.categoryId,
        phoneModels: p.phoneModels,
        images: p.images,
        featured: p.featured,
        isActive: p.isActive,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      push(isNew ? "Ürün eklendi" : "Ürün güncellendi");
      setEditing(null);
      router.refresh();
    } else {
      push(data.error ?? "Hata oluştu", "error");
    }
  }

  async function remove(id: string, name: string) {
    if (!confirm(`"${name}" ürününü silmek istediğine emin misin?`)) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      push(data.softDeleted ? "Ürün pasife alındı (siparişlerde mevcut)" : "Ürün silindi");
      router.refresh();
    } else {
      push(data.error ?? "Silinemedi", "error");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-extrabold">Ürünler</h1>
          <p className="text-muted text-sm">{products.length} ürün</p>
        </div>
        <Button onClick={() => setEditing({ ...EMPTY })}>
          <Plus className="size-4" /> Yeni Ürün
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {products.map((p) => (
          <div key={p.id} className="glass rounded-2xl p-3 flex gap-3">
            <div className="relative size-20 rounded-xl overflow-hidden bg-background-2 shrink-0">
              {p.images[0] && <Image src={p.images[0]} alt={p.name} fill className="object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-1">
                <h3 className="font-semibold text-sm truncate">{p.name}</h3>
                <div className="flex gap-1 shrink-0">
                  {p.featured && <Star className="size-3.5 fill-amber-400 text-amber-400" />}
                  {!p.isActive && <EyeOff className="size-3.5 text-muted" />}
                </div>
              </div>
              <p className="text-sm font-bold gradient-text mt-0.5">{formatPrice(p.price)}</p>
              <p className="text-xs text-muted mt-0.5">
                Stok: <span className={p.stock <= 5 ? "text-warning font-semibold" : ""}>{p.stock}</span>
              </p>
              <div className="flex gap-1.5 mt-2">
                <button
                  onClick={() => setEditing({ ...p })}
                  className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg glass hover:text-primary cursor-pointer transition-colors"
                >
                  <Pencil className="size-3" /> Düzenle
                </button>
                <button
                  onClick={() => remove(p.id, p.name)}
                  className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg glass hover:text-danger cursor-pointer transition-colors"
                >
                  <Trash2 className="size-3" /> Sil
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {editing && (
          <ProductModal
            product={editing}
            categories={categories}
            saving={saving}
            onClose={() => setEditing(null)}
            onSave={save}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ProductModal({
  product,
  categories,
  saving,
  onClose,
  onSave,
}: {
  product: Product;
  categories: Category[];
  saving: boolean;
  onClose: () => void;
  onSave: (p: Product) => void;
}) {
  const [p, setP] = useState(product);
  const input = "w-full h-11 px-3 rounded-xl glass text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <motion.div className="fixed inset-0 z-[120] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative glass-strong rounded-3xl p-6 w-full max-w-lg max-h-[88vh] overflow-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold">{p.id ? "Ürünü Düzenle" : "Yeni Ürün"}</h2>
          <button onClick={onClose} className="text-muted hover:text-foreground cursor-pointer" aria-label="Kapat">
            <X className="size-5" />
          </button>
        </div>

        <div className="space-y-3">
          <Field label="Ürün Adı">
            <input className={input} value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} placeholder="Aurora Glass Kılıf" />
          </Field>
          <Field label="Açıklama">
            <textarea className={`${input} h-auto py-2.5`} rows={3} value={p.description} onChange={(e) => setP({ ...p, description: e.target.value })} placeholder="Ürün açıklaması..." />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Fiyat (₺)">
              <input type="number" className={input} value={p.price} onChange={(e) => setP({ ...p, price: +e.target.value })} />
            </Field>
            <Field label="Stok">
              <input type="number" className={input} value={p.stock} onChange={(e) => setP({ ...p, stock: +e.target.value })} />
            </Field>
          </div>
          <Field label="Kategori">
            <select className={`${input} cursor-pointer`} value={p.categoryId ?? ""} onChange={(e) => setP({ ...p, categoryId: e.target.value || null })}>
              <option value="">Kategorisiz</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Uyumlu Modeller (virgülle ayır)">
            <input
              className={input}
              value={p.phoneModels.join(", ")}
              onChange={(e) => setP({ ...p, phoneModels: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
              placeholder="iPhone 15, Samsung Galaxy S24 Ultra"
            />
          </Field>
          <Field label="Görsel URL (opsiyonel)">
            <input
              className={input}
              value={p.images[0] ?? ""}
              onChange={(e) => setP({ ...p, images: e.target.value ? [e.target.value] : [] })}
              placeholder="/cases/aurora-glass-kilif.svg"
            />
          </Field>
          <div className="flex gap-4 pt-1">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={p.featured} onChange={(e) => setP({ ...p, featured: e.target.checked })} className="accent-[var(--primary)] size-4" />
              <Star className="size-4" /> Öne çıkan
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={p.isActive} onChange={(e) => setP({ ...p, isActive: e.target.checked })} className="accent-[var(--primary)] size-4" />
              <Eye className="size-4" /> Aktif
            </label>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Button variant="secondary" onClick={onClose} className="flex-1">İptal</Button>
          <Button onClick={() => onSave(p)} loading={saving} className="flex-1">Kaydet</Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs text-muted block mb-1.5">{label}</label>
      {children}
    </div>
  );
}
