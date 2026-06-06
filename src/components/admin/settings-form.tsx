"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toaster";
import type { SiteSettings } from "@/lib/settings";

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const router = useRouter();
  const push = useToast((s) => s.push);
  const [form, setForm] = useState({
    brandName: settings.brandName,
    tagline: settings.tagline,
    shippingFee: String(settings.shippingFee),
    freeShippingThreshold: String(settings.freeShippingThreshold),
    bannerText: settings.bannerText,
    supportPhone: settings.supportPhone,
  });
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      push("Ayarlar kaydedildi");
      router.refresh();
    } else push("Kaydedilemedi", "error");
  }

  const input = "w-full h-11 px-3 rounded-xl glass text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold">Site Ayarları</h1>
        <p className="text-muted text-sm">Marka, kargo ve genel ayarlar</p>
      </div>

      <div className="glass rounded-2xl p-5 max-w-xl space-y-4">
        <Field label="Marka Adı">
          <input className={input} value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} />
        </Field>
        <Field label="Slogan">
          <input className={input} value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
        </Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Kargo Ücreti (₺)">
            <input type="number" className={input} value={form.shippingFee} onChange={(e) => setForm({ ...form, shippingFee: e.target.value })} />
          </Field>
          <Field label="Ücretsiz Kargo Limiti (₺)">
            <input type="number" className={input} value={form.freeShippingThreshold} onChange={(e) => setForm({ ...form, freeShippingThreshold: e.target.value })} />
          </Field>
        </div>
        <Field label="Üst Banner Metni">
          <input className={input} value={form.bannerText} onChange={(e) => setForm({ ...form, bannerText: e.target.value })} />
        </Field>
        <Field label="Destek Telefonu">
          <input className={input} value={form.supportPhone} onChange={(e) => setForm({ ...form, supportPhone: e.target.value })} />
        </Field>

        <Button onClick={save} loading={saving} className="w-full !mt-6">
          <Save className="size-4" /> Ayarları Kaydet
        </Button>
      </div>
    </div>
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
