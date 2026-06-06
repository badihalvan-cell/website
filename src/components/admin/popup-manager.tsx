"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Megaphone, Power } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toaster";
import { formatDate } from "@/lib/utils";

type Popup = {
  id: string;
  title: string;
  text: string;
  linkUrl: string | null;
  linkLabel: string;
  isActive: boolean;
  createdAt: string;
};

export function PopupManager({ popups }: { popups: Popup[] }) {
  const router = useRouter();
  const push = useToast((s) => s.push);
  const [form, setForm] = useState({ title: "", text: "", linkUrl: "/urunler", linkLabel: "Keşfet" });
  const [saving, setSaving] = useState(false);

  async function create() {
    if (form.title.length < 2) {
      push("Başlık gir", "error");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/admin/popups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, isActive: true }),
    });
    setSaving(false);
    if (res.ok) {
      push("Reklam oluşturuldu ve yayına alındı");
      setForm({ title: "", text: "", linkUrl: "/urunler", linkLabel: "Keşfet" });
      router.refresh();
    } else push("Oluşturulamadı", "error");
  }

  async function toggle(id: string, isActive: boolean) {
    const res = await fetch(`/api/admin/popups/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    if (res.ok) {
      push(isActive ? "Reklam yayında" : "Reklam durduruldu");
      router.refresh();
    } else push("Hata", "error");
  }

  async function remove(id: string) {
    if (!confirm("Bu reklamı silmek istediğine emin misin?")) return;
    const res = await fetch(`/api/admin/popups/${id}`, { method: "DELETE" });
    if (res.ok) {
      push("Reklam silindi");
      router.refresh();
    } else push("Silinemedi", "error");
  }

  const input = "w-full h-11 px-3 rounded-xl glass text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold">Pop-up Reklamlar</h1>
        <p className="text-muted text-sm">Sitede gösterilecek açılır reklamları yönet</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* create */}
        <div className="glass rounded-2xl p-5 h-fit">
          <h2 className="font-bold mb-4 inline-flex items-center gap-2">
            <Plus className="size-5 text-primary" /> Yeni Reklam
          </h2>
          <div className="space-y-3">
            <input className={input} placeholder="Başlık (örn. %15 İndirim!)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <textarea className={`${input} h-auto py-2.5`} rows={3} placeholder="Açıklama metni" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <input className={input} placeholder="Link (örn. /urunler)" value={form.linkUrl} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })} />
              <input className={input} placeholder="Buton metni" value={form.linkLabel} onChange={(e) => setForm({ ...form, linkLabel: e.target.value })} />
            </div>
            <Button onClick={create} loading={saving} className="w-full">Oluştur & Yayınla</Button>
            <p className="text-xs text-muted">Not: Aynı anda yalnızca bir reklam aktif olabilir. Yeni reklam diğerlerini durdurur.</p>
          </div>
        </div>

        {/* list */}
        <div>
          <h2 className="font-bold mb-4 inline-flex items-center gap-2">
            <Megaphone className="size-5 text-primary" /> Mevcut Reklamlar
          </h2>
          {popups.length === 0 ? (
            <div className="glass rounded-2xl p-8 text-center text-muted">Henüz reklam yok.</div>
          ) : (
            <div className="space-y-3">
              {popups.map((p) => (
                <div key={p.id} className="glass rounded-2xl p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm flex items-center gap-2">
                        {p.title}
                        {p.isActive && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-success/15 text-success font-bold">AKTİF</span>}
                      </p>
                      <p className="text-xs text-muted mt-1 line-clamp-2">{p.text}</p>
                      <p className="text-[11px] text-muted mt-1">{formatDate(p.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => toggle(p.id, !p.isActive)} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg glass cursor-pointer hover:text-primary">
                      <Power className="size-3.5" /> {p.isActive ? "Durdur" : "Yayınla"}
                    </button>
                    <button onClick={() => remove(p.id)} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg glass text-danger cursor-pointer hover:border-danger/40">
                      <Trash2 className="size-3.5" /> Sil
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
