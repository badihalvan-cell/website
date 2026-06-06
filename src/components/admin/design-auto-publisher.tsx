"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, Loader2, Sparkles, Check, ImageIcon, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toaster";
import { PhoneMockup } from "@/components/phone-mockup";

const BASE_COLORS = ["#111827", "#0b1020", "#7C3AED", "#0EA5E9", "#F472B6", "#FBBF24", "#FFFFFF"];

export function DesignAutoPublisher({
  categories,
  phoneModels,
}: {
  categories: { id: string; name: string }[];
  phoneModels: string[];
}) {
  const router = useRouter();
  const push = useToast((s) => s.push);
  const fileRef = useRef<HTMLInputElement>(null);

  const [designUrl, setDesignUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [baseColor, setBaseColor] = useState(BASE_COLORS[0]);
  const [previewModel, setPreviewModel] = useState(
    phoneModels.find((m) => m.toLowerCase().includes("iphone")) ?? phoneModels[0] ?? "iPhone 15 Pro Max"
  );
  const [form, setForm] = useState({
    name: "",
    price: 249,
    stock: 25,
    categoryId: "",
    featured: false,
  });
  const [models, setModels] = useState<string[]>([]);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (res.ok) {
      setDesignUrl(data.url);
      push("Tasarım yüklendi, önizleme hazır");
    } else {
      push(data.error ?? "Yükleme başarısız", "error");
    }
  }

  function toggleModel(m: string) {
    setModels((arr) => (arr.includes(m) ? arr.filter((x) => x !== m) : [...arr, m]));
  }

  async function publish() {
    if (!designUrl) {
      push("Önce bir tasarım yükle", "error");
      return;
    }
    if (form.name.trim().length < 2) {
      push("Ürün adı gir", "error");
      return;
    }
    setPublishing(true);
    const res = await fetch("/api/admin/auto-product", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        designUrl,
        name: form.name,
        price: Number(form.price),
        stock: Number(form.stock),
        categoryId: form.categoryId || null,
        phoneModels: models,
        baseColor,
        featured: form.featured,
      }),
    });
    const data = await res.json();
    setPublishing(false);
    if (res.ok) {
      push("Kılıf oluşturuldu ve yayınlandı");
      router.push("/admin/urunler");
      router.refresh();
    } else {
      push(data.error ?? "Yayınlanamadı", "error");
    }
  }

  const input =
    "w-full h-11 px-3 rounded-xl border border-border bg-foreground/[0.03] text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold">Tasarım Yükle & Otomatik Yayınla</h1>
        <p className="text-muted text-sm mt-1">
          Sadece düz tasarımını yükle; sistem otomatik olarak telefon kılıfına yerleştirip ürün olarak yayınlar.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* ---- Left: live mockup preview ---- */}
        <div className="rounded-2xl border border-border bg-background-2 p-5">
          <h2 className="text-sm font-bold mb-3 inline-flex items-center gap-2">
            <Sparkles className="size-4 text-primary" /> Canlı Kılıf Önizleme
          </h2>
          <div className="relative rounded-2xl overflow-hidden bg-[#0b1020] grid place-items-center aspect-[3/4]">
            {designUrl ? (
              <PhoneMockup
                designSrc={designUrl}
                model={previewModel}
                baseColor={baseColor}
                className="w-full h-full"
              />
            ) : (
              <div className="text-center text-muted px-6">
                <ImageIcon className="size-10 mx-auto mb-3 opacity-60" />
                <p className="text-sm">Tasarımını yükle, kılıf önizlemesi burada belirsin.</p>
              </div>
            )}
          </div>

          {/* preview model switcher */}
          <div className="mt-3">
            <label className="text-xs text-muted mb-1.5 flex items-center gap-1.5">
              <Smartphone className="size-3.5" /> Önizleme modeli
            </label>
            <select
              value={previewModel}
              onChange={(e) => setPreviewModel(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-border bg-foreground/[0.03] text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {(phoneModels.length ? phoneModels : ["iPhone 15 Pro Max"]).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* base color */}
          <div className="mt-4">
            <p className="text-xs text-muted mb-2">Kılıf zemin rengi (tasarımın kapatmadığı alanlar)</p>
            <div className="flex flex-wrap gap-2">
              {BASE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setBaseColor(c)}
                  className={`size-8 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                    baseColor === c ? "border-primary ring-2 ring-primary/30" : "border-border"
                  }`}
                  style={{ background: c }}
                  aria-label={`Zemin ${c}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* ---- Right: form ---- */}
        <div className="space-y-4">
          {/* upload */}
          <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full rounded-2xl border-2 border-dashed border-border hover:border-primary/50 transition-colors p-8 text-center cursor-pointer bg-foreground/[0.02]"
          >
            {uploading ? (
              <Loader2 className="size-8 mx-auto animate-spin text-primary" />
            ) : (
              <UploadCloud className="size-8 mx-auto text-primary" />
            )}
            <p className="font-semibold mt-3">
              {designUrl ? "Tasarımı değiştir" : "Tasarımı yükle"}
            </p>
            <p className="text-xs text-muted mt-1">PNG, JPG veya WebP · en fazla 5MB · kare/dikey önerilir</p>
          </button>

          <div className="rounded-2xl border border-border bg-background-2 p-5 space-y-4">
            <div>
              <label className="text-[13px] font-medium text-foreground/80 mb-1.5 block">Ürün adı</label>
              <input
                className={input}
                placeholder="örn. Neon Uzaylı Kılıf"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[13px] font-medium text-foreground/80 mb-1.5 block">Fiyat (₺)</label>
                <input
                  type="number"
                  className={input}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: +e.target.value })}
                />
              </div>
              <div>
                <label className="text-[13px] font-medium text-foreground/80 mb-1.5 block">Stok</label>
                <input
                  type="number"
                  className={input}
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: +e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="text-[13px] font-medium text-foreground/80 mb-1.5 block">Kategori</label>
              <select
                className={`${input} cursor-pointer`}
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              >
                <option value="">Kategorisiz</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[13px] font-medium text-foreground/80">Uyumlu modeller</label>
                <button
                  type="button"
                  onClick={() => setModels(models.length === phoneModels.length ? [] : [...phoneModels])}
                  className="text-xs text-primary hover:underline cursor-pointer"
                >
                  {models.length === phoneModels.length ? "Temizle" : "Tümünü seç"}
                </button>
              </div>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-auto no-scrollbar">
                {phoneModels.map((m) => {
                  const on = models.includes(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => toggleModel(m)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        on ? "gradient-primary text-primary-fg border-transparent" : "border-border hover:border-primary/40"
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="accent-[var(--primary)] size-4"
              />
              Ana sayfada öne çıkar
            </label>
          </div>

          <Button onClick={publish} size="lg" loading={publishing} disabled={!designUrl} className="w-full">
            {!publishing && <Check className="size-5" />}
            Kılıfı Oluştur & Yayınla
          </Button>
        </div>
      </div>
    </div>
  );
}
