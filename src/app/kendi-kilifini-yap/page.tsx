import { getAllPhoneModels } from "@/lib/products";
import { CaseDesigner } from "@/components/case-designer";

export const metadata = { title: "Kendi Kılıfını Yap" };

export default async function DesignPage() {
  const phoneModels = await getAllPhoneModels();
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(40px,8vw,80px)] leading-[0.88]">
            Tasarım <span className="text-primary">stüdyosu</span>
          </h1>
          <p className="text-muted mt-3 max-w-md">
            Fotoğrafını yükle, yazını ekle, rengini seç. Tasarımın soldaki önizlemede anında canlanır.
          </p>
        </div>
        <p className="text-sm text-muted">
          Adımlar: <span className="text-foreground font-medium">model → renk → öğeler → sepet</span>
        </p>
      </div>
      <CaseDesigner phoneModels={phoneModels.length ? phoneModels : ["iPhone 15", "Samsung Galaxy S24 Ultra"]} />
    </div>
  );
}
