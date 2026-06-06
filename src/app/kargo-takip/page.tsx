import Image from "next/image";
import Link from "next/link";
import { PackageSearch, MapPin, Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatPrice } from "@/lib/utils";
import { TrackingForm } from "@/components/tracking-form";
import { TrackingTimeline } from "@/components/tracking-timeline";
import { OrderStatusBadge } from "@/components/order-status-badge";

export const metadata = { title: "Kargo Takip" };

export default async function TrackingPage({
  searchParams,
}: {
  searchParams: Promise<{ no?: string }>;
}) {
  const { no } = await searchParams;
  const order = no
    ? await prisma.order.findUnique({ where: { orderNo: no }, include: { items: true } })
    : null;

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-12">
      {/* header */}
      <div className="mb-8">
        <p className="text-sm font-medium text-primary mb-2">Kargo Takip</p>
        <h1 className="font-display text-[clamp(40px,8vw,72px)] leading-[0.9]">Siparişin nerede?</h1>
        <p className="text-muted mt-3 max-w-md">
          Sipariş numaranı gir, kılıfların hangi aşamada olduğunu adım adım gör.
        </p>
      </div>

      {/* form */}
      <div className="rounded-3xl border border-border bg-background-2 p-5 sm:p-6">
        <TrackingForm initial={no} />
      </div>

      {/* not found */}
      {no && !order && (
        <div className="rounded-2xl border border-border bg-foreground/[0.02] p-8 text-center mt-6">
          <PackageSearch className="size-10 mx-auto text-muted mb-3" />
          <p className="font-semibold">Bu numarayla bir sipariş bulamadık</p>
          <p className="text-sm text-muted mt-1">
            <span className="font-mono text-foreground">{no}</span> numarasını kontrol et. Giriş yaptıysan{" "}
            <Link href="/hesap" className="text-primary hover:underline">
              Siparişlerim
            </Link>{" "}
            bölümünden de takip edebilirsin.
          </p>
        </div>
      )}

      {/* result */}
      {order && (
        <div className="mt-6 space-y-4">
          <div className="rounded-3xl border border-border bg-background-2 p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-7">
              <div>
                <p className="text-xs text-muted">Sipariş No</p>
                <p className="font-display text-2xl tabular-nums leading-none mt-0.5">{order.orderNo}</p>
                <p className="text-xs text-muted mt-1.5">{formatDate(order.createdAt)}</p>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>

            <TrackingTimeline status={order.status} />

            <div className="mt-7 grid sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-border bg-foreground/[0.02] p-4">
                <p className="text-xs text-muted inline-flex items-center gap-1.5">
                  <Package className="size-3.5" /> Kargo Firması
                </p>
                <p className="font-semibold mt-1">{order.carrier ?? "Atanıyor"}</p>
                {order.trackingNumber && (
                  <p className="text-sm text-muted mt-2">
                    Takip No: <span className="font-semibold tabular-nums text-foreground">{order.trackingNumber}</span>
                  </p>
                )}
              </div>
              <div className="rounded-2xl border border-border bg-foreground/[0.02] p-4">
                <p className="text-xs text-muted inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5" /> Teslimat
                </p>
                <p className="font-semibold mt-1">{order.shipName}</p>
                <p className="text-sm text-muted mt-1">
                  {order.shipDistrict}/{order.shipCity}
                </p>
              </div>
            </div>
          </div>

          {/* items */}
          <div className="rounded-3xl border border-border bg-background-2 p-6">
            <h2 className="font-display text-2xl mb-4">Sipariş İçeriği</h2>
            <div className="space-y-3">
              {order.items.map((it) => (
                <div key={it.id} className="flex items-center gap-3">
                  <div className="relative size-14 rounded-xl overflow-hidden bg-background-2 shrink-0">
                    {it.image && <Image src={it.image} alt={it.name} fill sizes="56px" className="object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{it.name}</p>
                    <p className="text-xs text-muted">{it.qty} adet</p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatPrice(it.unitPrice * it.qty)}
                  </span>
                </div>
              ))}
            </div>
            <div className="h-px bg-border my-4" />
            <div className="flex justify-between items-baseline">
              <span className="font-semibold">Toplam</span>
              <span className="font-display text-2xl text-primary tabular-nums">{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
