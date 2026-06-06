import { prisma } from "@/lib/prisma";
import { parseJSON } from "@/lib/utils";
import { ProductManager } from "@/components/admin/product-manager";

export default async function AdminProducts() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.category.findMany(),
  ]);

  return (
    <ProductManager
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
      products={products.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        price: p.price,
        stock: p.stock,
        images: parseJSON<string[]>(p.images, []),
        phoneModels: parseJSON<string[]>(p.phoneModels, []),
        categoryId: p.categoryId,
        featured: p.featured,
        isActive: p.isActive,
      }))}
    />
  );
}
