import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { toProductView } from "@/lib/products";
import { getSession } from "@/lib/auth";
import { formatPrice } from "@/lib/utils";
import { ProductGallery } from "@/components/product-gallery";
import { AddToCartPanel } from "@/components/add-to-cart-panel";
import { DesignProductView } from "@/components/design-product-view";
import { ReviewSection } from "@/components/review-section";
import { StarRating } from "@/components/ui/star-rating";
import { ProductCard } from "@/components/product-card";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  return { title: product?.name ?? "Ürün" };
}

export default async function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      reviews: { where: { isApproved: true }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!product || !product.isActive) notFound();

  const view = toProductView(product);
  const session = await getSession();

  const related = await prisma.product.findMany({
    where: { id: { not: product.id }, isActive: true, categoryId: product.categoryId },
    include: { category: true },
    take: 4,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      {/* breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted mb-6">
        <Link href="/" className="hover:text-foreground">Ana Sayfa</Link>
        <ChevronRight className="size-3.5" />
        <Link href="/urunler" className="hover:text-foreground">Kılıflar</Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{product.name}</span>
      </nav>

      {product.designUrl ? (
        /* design-based product → live, model-aware iPhone mockup */
        <DesignProductView
          product={view}
          designUrl={product.designUrl}
          baseColor={product.baseColor}
          description={product.description}
          categoryName={product.category?.name ?? null}
        />
      ) : (
        <div className="grid lg:grid-cols-2 gap-10">
          <ProductGallery images={view.images} name={product.name} />

          <div>
            {product.category && (
              <span className="inline-block px-2.5 py-1 rounded-full border border-border text-xs font-semibold text-primary mb-3">
                {product.category.name}
              </span>
            )}
            <h1 className="font-display text-[clamp(34px,5vw,56px)] leading-[0.95]">{product.name}</h1>

            <div className="flex items-center gap-2 mt-3">
              <StarRating value={view.ratingAvg} size={18} />
              <span className="text-sm text-muted">
                {view.ratingAvg.toFixed(1)} · {view.ratingCount} değerlendirme
              </span>
            </div>

            <p className="text-3xl font-extrabold text-primary mt-4 tabular-nums">{formatPrice(product.price)}</p>

            <p className="text-muted mt-4 leading-relaxed">{product.description}</p>

            <div className="my-6 h-px bg-border" />

            <AddToCartPanel product={view} />
          </div>
        </div>
      )}

      {/* reviews */}
      <div className="mt-16">
        <ReviewSection
          productId={product.id}
          loggedIn={!!session}
          reviews={product.reviews.map((r) => ({
            id: r.id,
            authorName: r.authorName,
            rating: r.rating,
            comment: r.comment,
            createdAt: r.createdAt.toISOString(),
          }))}
        />
      </div>

      {/* related */}
      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-extrabold mb-6">Benzer Kılıflar</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={toProductView(p)} index={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
