import { prisma } from "@/lib/prisma";
import { OrderManager } from "@/components/admin/order-manager";

export default async function AdminOrders() {
  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <OrderManager
      orders={orders.map((o) => ({
        id: o.id,
        orderNo: o.orderNo,
        createdAt: o.createdAt.toISOString(),
        status: o.status,
        total: o.total,
        shipName: o.shipName,
        shipPhone: o.shipPhone,
        shipCity: o.shipCity,
        shipDistrict: o.shipDistrict,
        shipLine: o.shipLine,
        trackingNumber: o.trackingNumber,
        carrier: o.carrier,
        items: o.items.map((it) => ({
          id: it.id,
          name: it.name,
          qty: it.qty,
          unitPrice: it.unitPrice,
        })),
      }))}
    />
  );
}
