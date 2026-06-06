"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Trash2, Clock, X } from "lucide-react";
import { StarRating } from "@/components/ui/star-rating";
import { useToast } from "@/components/toaster";
import { formatDate } from "@/lib/utils";

type Review = {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
  productName: string;
};

export function ReviewModerator({ reviews }: { reviews: Review[] }) {
  const router = useRouter();
  const push = useToast((s) => s.push);
  const [filter, setFilter] = useState<"pending" | "approved" | "all">("pending");
  const [busy, setBusy] = useState<string | null>(null);

  const list = reviews.filter((r) =>
    filter === "all" ? true : filter === "pending" ? !r.isApproved : r.isApproved
  );

  async function setApproved(id: string, isApproved: boolean) {
    setBusy(id);
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isApproved }),
    });
    setBusy(null);
    if (res.ok) {
      push(isApproved ? "Yorum onaylandı" : "Yorum yayından kaldırıldı");
      router.refresh();
    } else push("Hata oluştu", "error");
  }

  async function remove(id: string) {
    if (!confirm("Bu yorumu silmek istediğine emin misin?")) return;
    setBusy(id);
    const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    setBusy(null);
    if (res.ok) {
      push("Yorum silindi");
      router.refresh();
    } else push("Silinemedi", "error");
  }

  const pendingCount = reviews.filter((r) => !r.isApproved).length;

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold">Yorum Moderasyonu</h1>
        <p className="text-muted text-sm">{pendingCount} onay bekliyor</p>
      </div>

      <div className="flex gap-2 mb-4">
        {([
          ["pending", "Bekleyenler"],
          ["approved", "Onaylananlar"],
          ["all", "Tümü"],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
              filter === k ? "gradient-primary text-white" : "glass text-muted hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-muted">Yorum yok.</div>
      ) : (
        <div className="space-y-3">
          {list.map((r) => (
            <div key={r.id} className="glass rounded-2xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid place-items-center size-9 rounded-full gradient-primary text-white text-sm font-bold">
                    {r.authorName.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{r.authorName}</p>
                    <p className="text-xs text-muted">{r.productName} · {formatDate(r.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StarRating value={r.rating} size={14} />
                  {r.isApproved ? (
                    <span className="text-xs text-success font-medium inline-flex items-center gap-1"><Check className="size-3" /> Yayında</span>
                  ) : (
                    <span className="text-xs text-warning font-medium inline-flex items-center gap-1"><Clock className="size-3" /> Bekliyor</span>
                  )}
                </div>
              </div>
              <p className="text-sm text-foreground/90 mt-3">{r.comment}</p>
              <div className="flex gap-2 mt-3">
                {!r.isApproved ? (
                  <button onClick={() => setApproved(r.id, true)} disabled={busy === r.id} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg gradient-primary text-white cursor-pointer disabled:opacity-50">
                    <Check className="size-3.5" /> Onayla
                  </button>
                ) : (
                  <button onClick={() => setApproved(r.id, false)} disabled={busy === r.id} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg glass cursor-pointer disabled:opacity-50">
                    <X className="size-3.5" /> Yayından Kaldır
                  </button>
                )}
                <button onClick={() => remove(r.id)} disabled={busy === r.id} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg glass text-danger hover:border-danger/40 cursor-pointer disabled:opacity-50">
                  <Trash2 className="size-3.5" /> Sil
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
