"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Upload,
  Type,
  Trash2,
  Image as ImageIcon,
  Sparkles,
  Check,
  Loader2,
} from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { useToast } from "./toaster";
import { Button } from "./ui/button";
import { formatPrice } from "@/lib/utils";

const COLORS = [
  "#111827", "#7C3AED", "#06B6D4", "#F472B6", "#34D399",
  "#FB7185", "#FBBF24", "#3B82F6", "#FFFFFF", "#0EA5E9",
];
const TEXT_COLORS = ["#FFFFFF", "#111827", "#FBBF24", "#F472B6", "#22D3EE"];
const PRICE = 199;

type TextEl = { id: string; value: string; x: number; y: number; color: string; size: number };
type ImgEl = { url: string; x: number; y: number; scale: number };

export function CaseDesigner({ phoneModels }: { phoneModels: string[] }) {
  const router = useRouter();
  const push = useToast((s) => s.push);
  const add = useCart((s) => s.add);
  const stageRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [model, setModel] = useState(phoneModels[0] ?? "iPhone 15");
  const [color, setColor] = useState(COLORS[1]);
  const [img, setImg] = useState<ImgEl | null>(null);
  const [texts, setTexts] = useState<TextEl[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const drag = useRef<{ id: string } | null>(null);

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (res.ok) {
      setImg({ url: data.url, x: 50, y: 45, scale: 1 });
      setSelected("__img");
      push("Görsel eklendi — sürükleyerek konumlandır");
    } else {
      push(data.error ?? "Yükleme başarısız", "error");
    }
  }

  function addText() {
    const id = Math.random().toString(36).slice(2, 8);
    setTexts((t) => [...t, { id, value: "Yazını yaz", x: 50, y: 70, color: "#FFFFFF", size: 22 }]);
    setSelected(id);
  }

  function updateText(id: string, patch: Partial<TextEl>) {
    setTexts((t) => t.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }
  function removeSelected() {
    if (selected === "__img") setImg(null);
    else setTexts((t) => t.filter((x) => x.id !== selected));
    setSelected(null);
  }

  // dragging
  function onPointerDown(id: string, e: React.PointerEvent) {
    e.stopPropagation();
    drag.current = { id };
    setSelected(id);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!drag.current || !stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100));
    const id = drag.current.id;
    if (id === "__img") setImg((p) => (p ? { ...p, x, y } : p));
    else updateText(id, { x, y });
  }
  function onPointerUp() {
    drag.current = null;
  }

  async function addToCart() {
    setSaving(true);
    const overlays = [
      ...(img ? [{ type: "image" as const, value: img.url, x: img.x, y: img.y, scale: img.scale }] : []),
      ...texts.map((t) => ({
        type: "text" as const,
        value: t.value,
        x: t.x,
        y: t.y,
        scale: 1,
        color: t.color,
        size: t.size,
      })),
    ];
    const res = await fetch("/api/custom-designs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        basePhoneModel: model,
        baseColor: color,
        imageUrl: img?.url ?? null,
        previewUrl: img?.url ?? null,
        overlays,
        price: PRICE,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      push(data.error ?? "Tasarım kaydedilemedi", "error");
      return;
    }
    add({
      id: `design::${data.id}`,
      productId: null,
      customDesignId: data.id,
      name: "Özel Tasarım Kılıf",
      price: PRICE,
      image: img?.url ?? "",
      phoneModel: model,
      maxStock: 99,
    });
    setDone(true);
    push("Özel tasarımın sepete eklendi! 🎨");
    setTimeout(() => router.push("/sepet"), 900);
  }

  const selText = texts.find((t) => t.id === selected);

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* STAGE */}
      <div className="flex flex-col items-center">
        <div
          ref={stageRef}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          onClick={() => setSelected(null)}
          className="relative w-[260px] h-[520px] rounded-[3rem] border border-white/20 shadow-2xl select-none touch-none overflow-hidden"
          style={{ background: color, boxShadow: `0 40px 80px -30px ${color}` }}
        >
          {/* sheen */}
          <div
            className="absolute inset-0 pointer-events-none rounded-[3rem]"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.28), rgba(255,255,255,0.03) 40%, rgba(0,0,0,0.12))",
            }}
          />
          {/* camera */}
          <div className="absolute top-4 left-4 w-16 h-16 rounded-2xl bg-black/25 backdrop-blur grid grid-cols-2 gap-1.5 p-2 pointer-events-none">
            <span className="rounded-full bg-black/50 border border-white/20" />
            <span className="rounded-full bg-black/50 border border-white/20" />
            <span className="rounded-full bg-black/50 border border-white/20" />
            <span className="rounded-full bg-white/20" />
          </div>

          {/* image overlay */}
          {img && (
            <div
              onPointerDown={(e) => onPointerDown("__img", e)}
              className={`absolute cursor-grab active:cursor-grabbing ${
                selected === "__img" ? "ring-2 ring-white rounded-xl" : ""
              }`}
              style={{
                left: `${img.x}%`,
                top: `${img.y}%`,
                transform: `translate(-50%,-50%) scale(${img.scale})`,
                width: 150,
                height: 150,
              }}
            >
              <Image
                src={img.url}
                alt="Tasarım"
                fill
                className="object-contain pointer-events-none rounded-lg"
                unoptimized
              />
            </div>
          )}

          {/* text overlays */}
          {texts.map((t) => (
            <div
              key={t.id}
              onPointerDown={(e) => onPointerDown(t.id, e)}
              className={`absolute cursor-grab active:cursor-grabbing font-extrabold text-center px-1 whitespace-pre ${
                selected === t.id ? "ring-2 ring-white/80 rounded" : ""
              }`}
              style={{
                left: `${t.x}%`,
                top: `${t.y}%`,
                transform: "translate(-50%,-50%)",
                color: t.color,
                fontSize: t.size,
                textShadow: "0 1px 4px rgba(0,0,0,0.35)",
                maxWidth: "90%",
              }}
            >
              {t.value}
            </div>
          ))}
        </div>
        <p className="text-xs text-muted mt-4 text-center max-w-xs">
          Öğeleri sürükleyerek konumlandır. Üstüne tıklayınca düzenleme seçenekleri açılır.
        </p>
      </div>

      {/* CONTROLS */}
      <div className="space-y-5">
        {/* model */}
        <Section title="1. Telefon Modeli">
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-border bg-foreground/[0.03] text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {phoneModels.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </Section>

        {/* color */}
        <Section title="2. Kılıf Rengi">
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`size-9 rounded-full border-2 transition-transform cursor-pointer hover:scale-110 ${
                  color === c ? "border-primary ring-2 ring-primary/30" : "border-border"
                }`}
                style={{ background: c }}
                aria-label={`Renk ${c}`}
              />
            ))}
          </div>
        </Section>

        {/* elements */}
        <Section title="3. Tasarım Öğeleri">
          <div className="flex gap-2">
            <input ref={fileRef} type="file" accept="image/*" onChange={onUpload} className="hidden" />
            <Button variant="secondary" onClick={() => fileRef.current?.click()} loading={uploading} className="flex-1">
              {!uploading && <Upload className="size-4" />} Görsel Yükle
            </Button>
            <Button variant="secondary" onClick={addText} className="flex-1">
              <Type className="size-4" /> Yazı Ekle
            </Button>
          </div>
        </Section>

        {/* selected editor */}
        {(selText || selected === "__img") && (
          <Section title="Seçili Öğe">
            {selText && (
              <div className="space-y-3">
                <input
                  value={selText.value}
                  onChange={(e) => updateText(selText.id, { value: e.target.value })}
                  className="w-full h-11 px-3 rounded-xl border border-border bg-foreground/[0.03] text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Yazı"
                />
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted w-16">Boyut</span>
                  <input
                    type="range" min={12} max={46} value={selText.size}
                    onChange={(e) => updateText(selText.id, { size: +e.target.value })}
                    className="flex-1 accent-[var(--primary)]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted w-16">Renk</span>
                  {TEXT_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => updateText(selText.id, { color: c })}
                      className={`size-7 rounded-full border-2 cursor-pointer ${selText.color === c ? "border-primary" : "border-border"}`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>
            )}
            {selected === "__img" && img && (
              <div className="flex items-center gap-3">
                <ImageIcon className="size-4 text-muted shrink-0" />
                <span className="text-xs text-muted w-16">Boyut</span>
                <input
                  type="range" min={0.4} max={2} step={0.05} value={img.scale}
                  onChange={(e) => setImg({ ...img, scale: +e.target.value })}
                  className="flex-1 accent-[var(--primary)]"
                />
              </div>
            )}
            <button
              onClick={removeSelected}
              className="mt-3 inline-flex items-center gap-1.5 text-sm text-danger hover:underline cursor-pointer"
            >
              <Trash2 className="size-4" /> Öğeyi Sil
            </button>
          </Section>
        )}

        {/* add to cart */}
        <div className="rounded-2xl border border-primary/30 bg-primary/[0.06] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-muted">Özel Tasarım Kılıf</p>
              <p className="text-xs text-muted">{model}</p>
            </div>
            <span className="text-2xl font-extrabold gradient-text">{formatPrice(PRICE)}</span>
          </div>
          <Button onClick={addToCart} size="lg" className="w-full" disabled={saving || done}>
            {saving ? (
              <><Loader2 className="size-4 animate-spin" /> Kaydediliyor...</>
            ) : done ? (
              <><Check className="size-5" /> Sepete Eklendi</>
            ) : (
              <><Sparkles className="size-5" /> Tasarımı Sepete Ekle</>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-background-2 p-4">
      <h3 className="text-sm font-bold mb-3">{title}</h3>
      {children}
    </div>
  );
}
