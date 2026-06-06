import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getProducts, getAllPhoneModels } from "@/lib/products";
import { ProductCard } from "@/components/product-card";
import { ProductFilters } from "@/components/product-filters";
import { PackageOpen } from "lucide-react";

export const metadata = { title: "Tüm Kılıflar" };

type SP = { [key: string]: string | string[] | undefined };

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  const categorySlug = typeof sp.kategori === "string" ? sp.kategori : undefined;
  const phoneModel = typeof sp.model === "string" ? sp.model : undefined;
  const sort = typeof sp.sirala === "string" ? sp.sirala : undefined;
  const search = typeof sp.q === "string" ? sp.q : undefined;

  const [products, categories, phoneModels] = await Promise.all([
    getProducts({ categorySlug, phoneModel, sort, search }),
    prisma.category.findMany(),
    getAllPhoneModels(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold">Tüm Kılıflar</h1>
        <p className="text-muted mt-1">{products.length} ürün listeleniyor</p>
      </div>

      <Suspense>
        <ProductFilters
          categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
          phoneModels={phoneModels}
        />
      </Suspense>

      {products.length === 0 ? (
        <div className="glass rounded-3xl p-16 text-center mt-8">
          <PackageOpen className="size-12 mx-auto text-muted mb-4" />
          <p className="font-semibold">Aradığın kriterlere uygun kılıf bulunamadı</p>
          <p className="text-sm text-muted mt-1">Filtreleri değiştirip tekrar dene.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
