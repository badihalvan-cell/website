import Link from "next/link";
import { TrendingUp, ShoppingCart, Package, Users, AlertTriangle, MessageSquare } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { SalesChart } from "@/components/admin/sales-chart";

export default async function AdminDashboard() {
  const [orders, productCount, userCount, lowStock, pendingReviews] = await Promise.all([
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, include: { items: true } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.findMany({ where: { isActive: true, stock: { lte: 5 } }, orderBy: { stock: "asc" } }),
    prisma.review.count({ where: { isApproved: false } }),
  ]);

  const paidOrders = orders.filter((o) => o.status !== "CANCELLED");
  const revenue = paidOrders.reduce((s, o) => s + o.total, 0);

  // last 7 days chart
  const days: { label: string; total: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - i);
    const next = new Date(day);
    next.setDate(day.getDate() + 1);
    const total = paidOrders
      .filter((o) => o.createdAt >= day && o.createdAt < next)
      .reduce((s, o) => s + o.total, 0);
    days.push({ label: day.toLocaleDateString("tr-TR", { weekday: "short" }), total });
  }

  const stats = [
    { icon: TrendingUp, label: "Toplam Ciro", value: formatPrice(revenue), color: "text-emerald-400" },
    { icon: ShoppingCart, label: "Sipariş", value: orders.length.toString(), color: "text-sky-400" },
    { icon: Package, label: "Aktif Ürün", value: productCount.toString(), color: "text-violet-400" },
    { icon: Users, label: "Müşteri", value: userCount.toString(), color: "text-pink-400" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Genel Bakış</h1>
        <p className="text-muted text-sm">Mağazanın güncel durumu</p>
      </div>

      {/* stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="glass rounded-2xl p-4">
            <s.icon className={`size-5 ${s.color}`} />
            <p className="text-2xl font-extrabold mt-2">{s.value}</p>
            <p className="text-xs text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* chart */}
        <div className="lg:col-span-2 glass rounded-2xl p-5">
          <h2 className="font-bold mb-4">Son 7 Gün Ciro</h2>
          <SalesChart data={days} />
        </div>

        {/* alerts */}
        <div className="space-y-3">
          <Link href="/admin/yorumlar" className="block glass rounded-2xl p-4 card-hover">
            <MessageSquare className="size-5 text-amber-400" />
            <p className="text-2xl font-extrabold mt-2">{pendingReviews}</p>
            <p className="text-xs text-muted">Onay bekleyen yorum</p>
          </Link>
          <Link href="/admin/stok" className="block glass rounded-2xl p-4 card-hover">
            <AlertTriangle className="size-5 text-rose-400" />
            <p className="text-2xl font-extrabold mt-2">{lowStock.length}</p>
            <p className="text-xs text-muted">Düşük stoklu ürün</p>
          </Link>
        </div>
      </div>

      {/* recent orders */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold">Son Siparişler</h2>
          <Link href="/admin/siparisler" className="text-sm text-primary font-semibold hover:underline">
            Tümü →
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-muted text-sm text-center py-6">Henüz sipariş yok.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-muted text-left text-xs">
                  <th className="font-medium pb-2">Sipariş No</th>
                  <th className="font-medium pb-2">Tarih</th>
                  <th className="font-medium pb-2">Durum</th>
                  <th className="font-medium pb-2 text-right">Tutar</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.id} className="border-t border-border">
                    <td className="py-2.5 font-medium tabular-nums">{o.orderNo}</td>
                    <td className="py-2.5 text-muted">{formatDate(o.createdAt)}</td>
                    <td className="py-2.5"><OrderStatusBadge status={o.status} /></td>
                    <td className="py-2.5 text-right font-semibold">{formatPrice(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
