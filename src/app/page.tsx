import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Palette, Truck, ShieldCheck, RotateCcw, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getFeaturedProducts, getProducts, getAllPhoneModels } from "@/lib/products";
import { parseJSON } from "@/lib/utils";
import { ProductCard } from "@/components/product-card";
import { HomeHero } from "@/components/case-landing";

export default async function HomePage() {
  const [featured, topRated, categoriesRaw, models, ratingAgg, reviewCount] = await Promise.all([
    getFeaturedProducts(8),
    getProducts({ sort: "rating" }),
    prisma.category.findMany({
      include: {
        _count: { select: { products: { where: { isActive: true } } } },
        products: { where: { isActive: true }, take: 1, select: { images: true }, orderBy: { featured: "desc" } },
      },
    }),
    getAllPhoneModels(),
    prisma.product.aggregate({ _avg: { ratingAvg: true }, where: { isActive: true, ratingCount: { gt: 0 } } }),
    prisma.review.count({ where: { isApproved: true } }),
  ]);

  const categories = categoriesRaw
    .filter((c) => c._count.products > 0)
    .map((c) => ({
      name: c.name,
      slug: c.slug,
      count: c._count.products,
      image: parseJSON<string[]>(c.products[0]?.images ?? "", [])[0] ?? "/images/marakesh.jpg",
    }));
  const popularModels = models.slice(0, 8);
  const avgRating = ratingAgg._avg.ratingAvg ?? 4.9;

  return (
    <div>
      <HomeHero />

      {/* ===== Trust bar ===== */}
      <section className="border-y border-border bg-background-2">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-2 lg:grid-cols-4 divide-x divide-border">
          {[
            { icon: Truck, t: "Hızlı Kargo", d: "1-3 iş gününde kapında" },
            { icon: ShieldCheck, t: "Güvenli Ödeme", d: "256-bit SSL koruması" },
            { icon: RotateCcw, t: "14 Gün İade", d: "Koşulsuz para iadesi" },
            { icon: Palette, t: "Özel Tasarım", d: "Kendi kılıfını yarat" },
          ].map((f) => (
            <div key={f.t} className="flex items-center gap-3 px-4 py-5">
              <span className="grid place-items-center size-10 rounded-xl bg-primary/10 text-primary shrink-0">
                <f.icon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{f.t}</p>
                <p className="text-xs text-muted truncate">{f.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Categories ===== */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-16">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="font-display text-[clamp(32px,5vw,56px)] leading-[0.95]">Kategoriler</h2>
          <Link href="/urunler" className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1">
            Tüm kılıflar <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/urunler?kategori=${c.slug}`}
              className="group relative aspect-[4/5] sm:aspect-[4/3] rounded-3xl overflow-hidden border border-border"
            >
              <Image
                src={c.image}
                alt={`${c.name} kılıflar`}
                fill
                sizes="(max-width:1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="font-display text-2xl text-white leading-none">{c.name}</p>
                <p className="text-xs text-white/75 mt-1">{c.count} ürün</p>
              </div>
              <span className="absolute top-3 right-3 grid place-items-center size-8 rounded-full bg-white/15 backdrop-blur text-white opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all">
                <ArrowRight className="size-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ===== Featured products ===== */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-16">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-[clamp(32px,5vw,56px)] leading-[0.95]">Öne Çıkan Kılıflar</h2>
            <p className="text-muted text-sm mt-1">En çok tercih edilen tasarımlar</p>
          </div>
          <Link href="/urunler" className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0">
            Tümünü gör <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>

      {/* ===== Shop by phone model ===== */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-16">
        <div className="glass rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-[clamp(26px,4vw,40px)] leading-none">Telefon Modeline Göre</h2>
              <p className="text-muted text-sm mt-1">Modeline tam oturan kılıfı saniyeler içinde bul</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {popularModels.map((m) => (
              <Link
                key={m}
                href={`/urunler?model=${encodeURIComponent(m)}`}
                className="px-4 py-2.5 rounded-xl border border-border bg-foreground/[0.03] text-sm font-medium hover:border-primary/50 hover:text-primary transition-colors"
              >
                {m}
              </Link>
            ))}
            <Link
              href="/urunler"
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-primary hover:underline inline-flex items-center gap-1"
            >
              Tüm modeller <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Top rated + social proof ===== */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-16">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-[clamp(32px,5vw,56px)] leading-[0.95]">Çok Beğenilenler</h2>
            <p className="text-sm mt-1 inline-flex items-center gap-1.5 text-muted">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-foreground">{avgRating.toFixed(1)}</span>
              ortalama puan · {reviewCount.toLocaleString("tr-TR")} değerlendirme
            </p>
          </div>
          <Link href="/urunler?sirala=rating" className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0">
            Tümünü gör <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {topRated.slice(0, 4).map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>

      {/* ===== Custom design CTA ===== */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="relative overflow-hidden rounded-3xl gradient-primary p-8 sm:p-14 text-primary-fg">
          <div className="absolute -right-12 -top-12 size-64 rounded-full bg-white/10 blur-2xl" />
          <div className="relative max-w-xl">
            <Palette className="size-10 mb-4" />
            <h2 className="font-display text-[clamp(34px,5vw,64px)] leading-[0.95]">Hayalindeki kılıfı tasarla</h2>
            <p className="mt-3 text-primary-fg/85 max-w-md">
              Fotoğrafını yükle, yazını ekle, anında önizle. Sana özel kılıf 48 saatte kapında.
            </p>
            <Link
              href="/kendi-kilifini-yap"
              className="inline-flex items-center gap-2 mt-7 font-semibold text-sm px-7 py-3.5 rounded-full bg-card-solid text-foreground hover:-translate-y-0.5 transition-transform"
            >
              Tasarlamaya Başla <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
