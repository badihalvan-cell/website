import { prisma } from "@/lib/prisma";
import { parseJSON } from "@/lib/utils";
import { StockManager } from "@/components/admin/stock-manager";

export default async function AdminStock() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { stock: "asc" },
  });
  return (
    <StockManager
      products={products.map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        stock: p.stock,
        image: parseJSON<string[]>(p.images, [])[0] ?? "",
      }))}
    />
  );
}
