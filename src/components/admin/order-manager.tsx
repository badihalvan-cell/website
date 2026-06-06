"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Truck, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toaster";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { formatPrice, formatDate, ORDER_STATUS } from "@/lib/utils";

type Item = { id: string; name: string; qty: number; unitPrice: number };
type Order = {
  id: string;
  orderNo: string;
  createdAt: string;
  status: string;
  total: number;
  shipName: string;
  shipPhone: string;
  shipCity: string;
  shipDistrict: string;
  shipLine: string;
  trackingNumber: string | null;
  carrier: string | null;
  items: Item[];
};

const STATUSES = Object.keys(ORDER_STATUS);
const CARRIERS = ["Yurtiçi Kargo", "Aras Kargo", "MNG Kargo", "PTT Kargo", "Sürat Kargo"];

export function OrderManager({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const push = useToast((s) => s.push);
  const [open, setOpen] = useState<string | null>(orders[0]?.id ?? null);
  const [filter, setFilter] = useState<string>("ALL");

  const filtered = filter === "ALL" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold">Siparişler</h1>
        <p className="text-muted text-sm">{orders.length} sipariş</p>
      </div>

      {/* filter chips */}
      <div className="flex flex-wrap gap-2 mb-4">
        <Chip active={filter === "ALL"} onClick={() => setFilter("ALL")} label={`Tümü (${orders.length})`} />
        {STATUSES.map((s) => {
          const n = orders.filter((o) => o.status === s).length;
          if (n === 0) return null;
          return <Chip key={s} active={filter === s} onClick={() => setFilter(s)} label={`${ORDER_STATUS[s].label} (${n})`} />;
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-muted">Bu durumda sipariş yok.</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => (
            <div key={o.id} className="glass rounded-2xl overflow-hidden">
              <button
                onClick={() => setOpen(open === o.id ? null : o.id)}
                className="w-full flex items-center justify-between gap-3 p-4 cursor-pointer hover:bg-foreground/5 transition-colors"
              >
                <div className="text-left min-w-0">
                  <p className="font-bold tabular-nums truncate">{o.orderNo}</p>
                  <p className="text-xs text-muted">{formatDate(o.createdAt)} · {o.shipName}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <OrderStatusBadge status={o.status} />
                  <span className="font-extrabold gradient-text hidden sm:inline">{formatPrice(o.total)}</span>
                  <ChevronDown className={`size-4 transition-transform ${open === o.id ? "rotate-180" : ""}`} />
                </div>
              </button>

              <AnimatePresence>
                {open === o.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-t border-border"
                  >
                    <OrderEditor order={o} onSaved={() => router.refresh()} push={push} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function OrderEditor({
  order,
  onSaved,
  push,
}: {
  order: Order;
  onSaved: () => void;
  push: (m: string, t?: "success" | "error" | "info") => void;
}) {
  const [status, setStatus] = useState(order.status);
  const [carrier, setCarrier] = useState(order.carrier ?? CARRIERS[0]);
  const [tracking, setTracking] = useState(order.trackingNumber ?? "");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const res = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, carrier, trackingNumber: tracking || null }),
    });
    setSaving(false);
    if (res.ok) {
      push("Sipariş güncellendi");
      onSaved();
    } else {
      push("Güncellenemedi", "error");
    }
  }

  function genTracking() {
    setTracking("TR" + Math.random().toString().slice(2, 13));
  }

  const input = "w-full h-10 px-3 rounded-xl glass text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="p-4 grid lg:grid-cols-2 gap-5">
      {/* left: items + address */}
      <div>
        <h4 className="text-sm font-bold mb-2">Ürünler</h4>
        <div className="space-y-1.5 mb-4">
          {order.items.map((it) => (
            <div key={it.id} className="flex justify-between text-sm">
              <span className="text-muted">{it.qty}× {it.name}</span>
              <span className="font-medium">{formatPrice(it.unitPrice * it.qty)}</span>
            </div>
          ))}
          <div className="h-px bg-border my-2" />
          <div className="flex justify-between text-sm font-bold">
            <span>Toplam</span><span className="gradient-text">{formatPrice(order.total)}</span>
          </div>
        </div>
        <h4 className="text-sm font-bold mb-1">Teslimat</h4>
        <p className="text-sm text-muted">{order.shipName} · {order.shipPhone}</p>
        <p className="text-sm text-muted">{order.shipLine}, {order.shipDistrict}/{order.shipCity}</p>
      </div>

      {/* right: status + tracking */}
      <div className="space-y-3">
        <div>
          <label className="text-xs text-muted block mb-1.5">Sipariş Durumu</label>
          <select className={`${input} cursor-pointer`} value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{ORDER_STATUS[s].label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-muted block mb-1.5">Kargo Firması</label>
          <select className={`${input} cursor-pointer`} value={carrier} onChange={(e) => setCarrier(e.target.value)}>
            {CARRIERS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-muted block mb-1.5">Takip Numarası</label>
          <div className="flex gap-2">
            <input className={input} value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="TR..." />
            <Button variant="secondary" size="sm" onClick={genTracking} className="shrink-0">
              <Truck className="size-4" /> Üret
            </Button>
          </div>
        </div>
        <Button onClick={save} loading={saving} className="w-full">
          <Check className="size-4" /> Kaydet
        </Button>
      </div>
    </div>
  );
}

function Chip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
        active ? "gradient-primary text-white" : "glass text-muted hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}
