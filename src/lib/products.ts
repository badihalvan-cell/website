import { prisma } from "./prisma";
import { parseJSON } from "./utils";
import type { ProductView } from "./types";
import type { Prisma } from "@prisma/client";

type ProductWithCat = Prisma.ProductGetPayload<{ include: { category: true } }>;

export function toProductView(p: ProductWithCat): ProductView {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    stock: p.stock,
    images: parseJSON<string[]>(p.images, []),
    phoneModels: parseJSON<string[]>(p.phoneModels, []),
    featured: p.featured,
    ratingAvg: p.ratingAvg,
    ratingCount: p.ratingCount,
    categoryName: p.category?.name ?? null,
  };
}

export async function getFeaturedProducts(limit = 8): Promise<ProductView[]> {
  const rows = await prisma.product.findMany({
    where: { isActive: true, featured: true },
    include: { category: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.map(toProductView);
}

export async function getProducts(opts: {
  categorySlug?: string;
  phoneModel?: string;
  sort?: string;
  search?: string;
} = {}): Promise<ProductView[]> {
  const where: Prisma.ProductWhereInput = { isActive: true };
  if (opts.categorySlug) where.category = { slug: opts.categorySlug };
  if (opts.search) where.name = { contains: opts.search };

  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
  if (opts.sort === "price-asc") orderBy = { price: "asc" };
  else if (opts.sort === "price-desc") orderBy = { price: "desc" };
  else if (opts.sort === "rating") orderBy = { ratingAvg: "desc" };

  const rows = await prisma.product.findMany({
    where,
    include: { category: true },
    orderBy,
  });
  let views = rows.map(toProductView);
  if (opts.phoneModel) {
    views = views.filter((v) => v.phoneModels.includes(opts.phoneModel!));
  }
  return views;
}

export async function getAllPhoneModels(): Promise<string[]> {
  const rows = await prisma.product.findMany({ select: { phoneModels: true } });
  const set = new Set<string>();
  rows.forEach((r) => parseJSON<string[]>(r.phoneModels, []).forEach((m) => set.add(m)));
  return Array.from(set).sort();
}
