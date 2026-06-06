"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { CreditCard, Lock, CheckCircle2, Truck, Package } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { useToast } from "./toaster";
import { Button } from "./ui/button";
import { formatPrice } from "@/lib/utils";

type Address = {
  id: string;
  title: string;
  fullName: string;
  phone: string;
  city: string;
  district: string;
  line: string;
};

export function CheckoutView({
  shippingFee,
  freeThreshold,
  addresses,
  loggedIn,
}: {
  shippingFee: number;
  freeThreshold: number;
  addresses: Address[];
  loggedIn: boolean;
}) {
  const router = useRouter();
  const push = useToast((s) => s.push);
  const { items, clear } = useCart();
  const subtotal = useCart((s) => s.subtotal());
  const shipping = subtotal >= freeThreshold || subtotal === 0 ? 0 : shippingFee;
  const total = subtotal + shipping;

  const [selectedAddr, setSelectedAddr] = useState<string>(addresses[0]?.id ?? "new");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const [form, setForm] = useState({ fullName: "", phone: "", city: "", district: "", line: "" });
  const [card, setCard] = useState({ number: "", name: "", exp: "", cvv: "" });
  const [saveAddress, setSaveAddress] = useState(false);

  function set<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) {
      push("Sepetin boş", "error");
      return;
    }

    let shippingData;
    if (selectedAddr !== "new") {
      const a = addresses.find((x) => x.id === selectedAddr)!;
      shippingData = { fullName: a.fullName, phone: a.phone, city: a.city, district: a.district, line: a.line };
    } else {
      if (!form.fullName || !form.phone || !form.city || !form.district || form.line.length < 5) {
        push("Lütfen teslimat bilgilerini eksiksiz doldur", "error");
        return;
      }
      shippingData = form;
    }

    if (card.number.replace(/\s/g, "").length < 12 || card.cvv.length < 3) {
      push("Lütfen geçerli kart bilgisi gir (demo)", "error");
      return;
    }

    setLoading(true);
    // simulate payment processing
    await new Promise((r) => setTimeout(r, 1200));

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({
          productId: i.productId,
          customDesignId: i.customDesignId,
          name: i.name,
          qty: i.qty,
          phoneModel: i.phoneModel,
          image: i.image,
        })),
        shipping: shippingData,
        saveAddress: selectedAddr === "new" && loggedIn && saveAddress,
        addressTitle: "Adresim",
      }),
    });
    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      clear();
      setSuccess(data.orderNo);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      push(data.error ?? "Sipariş oluşturulamadı", "error");
    }
  }

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass rounded-3xl p-10 text-center max-w-lg mx-auto"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.1 }}
          className="grid place-items-center size-20 rounded-full bg-success/15 text-success mx-auto mb-5"
        >
          <CheckCircle2 className="size-11" />
        </motion.div>
        <h2 className="text-2xl font-extrabold">Siparişin Alındı! 🎉</h2>
        <p className="text-muted mt-2">Ödemen başarıyla tamamlandı. Kılıfların hazırlanıyor.</p>
        <div className="glass rounded-2xl p-4 mt-6 inline-flex items-center gap-3">
          <Package className="size-5 text-primary" />
          <div className="text-left">
            <p className="text-xs text-muted">Sipariş Numaran</p>
            <p className="font-bold tabular-nums">{success}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 mt-7 justify-center">
          <Link href={`/kargo-takip?no=${success}`}>
            <Button size="lg"><Truck className="size-4" /> Kargonu Takip Et</Button>
          </Link>
          <Link href="/urunler">
            <Button size="lg" variant="secondary">Alışverişe Devam</Button>
          </Link>
        </div>
      </motion.div>
    );
  }

  const inputCls =
    "w-full h-11 px-3.5 rounded-xl glass text-sm focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted/70";

  return (
    <form onSubmit={placeOrder} className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-5">
        {/* Address */}
        <section className="glass rounded-2xl p-5">
          <h3 className="font-bold mb-4 inline-flex items-center gap-2">
            <Truck className="size-5 text-primary" /> Teslimat Adresi
          </h3>

          {addresses.length > 0 && (
            <div className="grid sm:grid-cols-2 gap-3 mb-4">
              {addresses.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setSelectedAddr(a.id)}
                  className={`text-left glass rounded-xl p-3 border transition-all cursor-pointer ${
                    selectedAddr === a.id ? "border-primary ring-1 ring-primary" : "border-border"
                  }`}
                >
                  <p className="text-sm font-semibold">{a.title} · {a.fullName}</p>
                  <p className="text-xs text-muted mt-1 line-clamp-2">
                    {a.line}, {a.district}/{a.city}
                  </p>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedAddr("new")}
                className={`text-left glass rounded-xl p-3 border transition-all cursor-pointer ${
                  selectedAddr === "new" ? "border-primary ring-1 ring-primary" : "border-border"
                }`}
              >
                <p className="text-sm font-semibold">+ Yeni Adres</p>
                <p className="text-xs text-muted mt-1">Farklı bir adrese gönder</p>
              </button>
            </div>
          )}

          {selectedAddr === "new" && (
            <div className="grid sm:grid-cols-2 gap-3">
              <input className={inputCls} placeholder="Ad Soyad" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} />
              <input className={inputCls} placeholder="Telefon" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
              <input className={inputCls} placeholder="İl" value={form.city} onChange={(e) => set("city", e.target.value)} />
              <input className={inputCls} placeholder="İlçe" value={form.district} onChange={(e) => set("district", e.target.value)} />
              <textarea className={`${inputCls} sm:col-span-2 h-auto py-2.5`} rows={2} placeholder="Açık adres" value={form.line} onChange={(e) => set("line", e.target.value)} />
              {loggedIn && (
                <label className="sm:col-span-2 flex items-center gap-2 text-sm text-muted cursor-pointer">
                  <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="accent-[var(--primary)] size-4" />
                  Bu adresi hesabıma kaydet
                </label>
              )}
            </div>
          )}
        </section>

        {/* Payment (demo) */}
        <section className="glass rounded-2xl p-5">
          <h3 className="font-bold mb-1 inline-flex items-center gap-2">
            <CreditCard className="size-5 text-primary" /> Ödeme Bilgileri
          </h3>
          <p className="text-xs text-muted mb-4 inline-flex items-center gap-1.5">
            <Lock className="size-3.5" /> Demo ödeme — gerçek kart çekimi yapılmaz. Test için herhangi bir numara gir.
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            <input className={`${inputCls} sm:col-span-2`} placeholder="Kart Numarası (örn. 4242 4242 4242 4242)" value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} inputMode="numeric" />
            <input className={`${inputCls} sm:col-span-2`} placeholder="Kart Üzerindeki İsim" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} />
            <input className={inputCls} placeholder="Son Kullanma (AA/YY)" value={card.exp} onChange={(e) => setCard({ ...card, exp: e.target.value })} />
            <input className={inputCls} placeholder="CVV" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value })} inputMode="numeric" maxLength={4} />
          </div>
        </section>
      </div>

      {/* Summary */}
      <div>
        <div className="glass rounded-2xl p-5 sticky top-24">
          <h3 className="font-bold text-lg mb-4">Özet</h3>
          <div className="space-y-2.5 max-h-52 overflow-auto no-scrollbar mb-4">
            {items.map((i) => (
              <div key={i.id} className="flex justify-between text-sm gap-2">
                <span className="text-muted truncate">{i.qty}× {i.name}</span>
                <span className="font-medium shrink-0">{formatPrice(i.price * i.qty)}</span>
              </div>
            ))}
          </div>
          <div className="h-px bg-border my-3" />
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted">Ara Toplam</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted">Kargo</span><span>{shipping === 0 ? "Ücretsiz" : formatPrice(shipping)}</span></div>
            <div className="h-px bg-border my-1" />
            <div className="flex justify-between"><span className="font-bold">Toplam</span><span className="font-extrabold gradient-text text-base">{formatPrice(total)}</span></div>
          </div>
          <Button type="submit" size="lg" loading={loading} className="w-full mt-5">
            {loading ? "Ödeme alınıyor..." : <><Lock className="size-4" /> {formatPrice(total)} Öde</>}
          </Button>
          <p className="text-[11px] text-muted text-center mt-3">Siparişi onaylayarak satış sözleşmesini kabul edersin.</p>
        </div>
      </div>
    </form>
  );
}
