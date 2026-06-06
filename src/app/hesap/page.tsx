import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Package, MapPin, ShoppingBag, Truck, LogOut } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { LogoutButton } from "@/components/logout-button";

export const metadata = { title: "Hesabım" };

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/giris");

  const [orders, addresses] = await Promise.all([
    prisma.order.findMany({
      where: { userId: session.id },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.address.findMany({ where: { userId: session.id }, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
      {/* header */}
      <div className="glass rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <span className="grid place-items-center size-14 rounded-2xl gradient-primary text-white text-xl font-extrabold">
            {session.name.charAt(0).toUpperCase()}
          </span>
          <div>
            <h1 className="text-xl font-extrabold">{session.name}</h1>
            <p className="text-sm text-muted">{session.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {session.role === "ADMIN" && (
            <Link href="/admin" className="text-sm font-semibold text-primary hover:underline">
              Admin Panel →
            </Link>
          )}
          <LogoutButton />
        </div>
      </div>

      {/* stats */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <Stat icon={ShoppingBag} value={orders.length} label="Sipariş" />
        <Stat
          icon={Truck}
          value={orders.filter((o) => ["SHIPPED", "DELIVERED"].includes(o.status)).length}
          label="Kargolanan"
        />
        <Stat icon={MapPin} value={addresses.length} label="Adres" />
      </div>

      {/* orders */}
      <h2 className="text-lg font-bold mb-4 inline-flex items-center gap-2">
        <Package className="size-5 text-primary" /> Siparişlerim
      </h2>
      {orders.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-muted mb-8">
          Henüz siparişin yok.{" "}
          <Link href="/urunler" className="text-primary font-semibold hover:underline">
            Alışverişe başla
          </Link>
        </div>
      ) : (
        <div className="space-y-3 mb-10">
          {orders.map((o) => (
            <div key={o.id} className="glass rounded-2xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div>
                  <p className="font-bold tabular-nums">{o.orderNo}</p>
                  <p className="text-xs text-muted">{formatDate(o.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={o.status} />
                  <span className="font-extrabold gradient-text">{formatPrice(o.total)}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {o.items.map((it) => (
                  <div key={it.id} className="flex items-center gap-2 glass rounded-lg p-1.5 pr-3">
                    <div className="relative size-9 rounded-md overflow-hidden bg-background-2 shrink-0">
                      {it.image && <Image src={it.image} alt={it.name} fill className="object-cover" />}
                    </div>
                    <span className="text-xs">
                      {it.qty}× {it.name}
                    </span>
                  </div>
                ))}
              </div>
              {o.trackingNumber && (
                <div className="mt-3 pt-3 border-t border-border flex items-center justify-between gap-2">
                  <p className="text-xs text-muted">
                    Kargo: <span className="font-semibold text-foreground">{o.carrier}</span> ·{" "}
                    {o.trackingNumber}
                  </p>
                  <Link
                    href={`/kargo-takip?no=${o.orderNo}`}
                    className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
                  >
                    <Truck className="size-3.5" /> Takip Et
                  </Link>
                </div>
              )}
              {!o.trackingNumber && o.status !== "CANCELLED" && (
                <Link
                  href={`/kargo-takip?no=${o.orderNo}`}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <Truck className="size-3.5" /> Durumu Takip Et
                </Link>
              )}
            </div>
          ))}
        </div>
      )}

      {/* addresses */}
      <h2 className="text-lg font-bold mb-4 inline-flex items-center gap-2">
        <MapPin className="size-5 text-primary" /> Adreslerim
      </h2>
      {addresses.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center text-muted">
          Kayıtlı adresin yok. İlk siparişinde ekleyebilirsin.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {addresses.map((a) => (
            <div key={a.id} className="glass rounded-2xl p-4">
              <p className="font-semibold">{a.title}</p>
              <p className="text-sm mt-1">{a.fullName} · {a.phone}</p>
              <p className="text-sm text-muted mt-1">
                {a.line}, {a.district}/{a.city}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof Package;
  value: number;
  label: string;
}) {
  return (
    <div className="glass rounded-2xl p-4 text-center">
      <Icon className="size-5 mx-auto text-primary mb-1.5" />
      <p className="text-2xl font-extrabold">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}
