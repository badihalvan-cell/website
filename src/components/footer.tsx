import Link from "next/link";
import Image from "next/image";
import { Sparkles, Phone, Truck, ShieldCheck, RotateCcw } from "lucide-react";
import type { SiteSettings } from "@/lib/settings";

export function Footer({ settings }: { settings: SiteSettings }) {
  const features = [
    { icon: Truck, title: "Hızlı Kargo", desc: "1-3 iş gününde kapında" },
    { icon: ShieldCheck, title: "Güvenli Ödeme", desc: "256-bit SSL koruması" },
    { icon: RotateCcw, title: "Kolay İade", desc: "14 gün koşulsuz iade" },
    { icon: Sparkles, title: "Özel Tasarım", desc: "Kendi kılıfını yarat" },
  ];

  return (
    <footer className="mt-24">
      {/* Feature strip */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-12">
          {features.map((f) => (
            <div key={f.title} className="glass rounded-2xl p-4 flex items-center gap-3">
              <span className="grid place-items-center size-11 rounded-xl bg-primary/10 text-primary shrink-0">
                <f.icon className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">{f.title}</p>
                <p className="text-xs text-muted">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-1">
              <Link href="/" className="inline-block mb-4" aria-label={settings.brandName}>
                <Image
                  src="/logo.png"
                  alt={settings.brandName}
                  width={846}
                  height={362}
                  className="h-8 w-auto"
                />
              </Link>
              <p className="text-sm text-muted">{settings.tagline}</p>
              <p className="mt-4 inline-flex items-center gap-2 text-sm text-muted">
                <Phone className="size-4" /> {settings.supportPhone}
              </p>
            </div>

            <FooterCol
              title="Alışveriş"
              links={[
                { href: "/urunler", label: "Tüm Kılıflar" },
                { href: "/urunler?kategori=premium", label: "Premium Seri" },
                { href: "/urunler?kategori=renkli", label: "Renkli Seri" },
                { href: "/kendi-kilifini-yap", label: "Kendi Kılıfını Yap" },
              ]}
            />
            <FooterCol
              title="Hesap"
              links={[
                { href: "/hesap", label: "Hesabım" },
                { href: "/hesap", label: "Siparişlerim" },
                { href: "/kargo-takip", label: "Kargo Takip" },
                { href: "/giris", label: "Giriş Yap" },
              ]}
            />
            <FooterCol
              title="Kurumsal"
              links={[
                { href: "#", label: "Hakkımızda" },
                { href: "#", label: "İletişim" },
                { href: "#", label: "Gizlilik Politikası" },
                { href: "#", label: "İade & Değişim" },
              ]}
            />
          </div>

          <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
            <p>© {new Date().getFullYear()} {settings.brandName}. Tüm hakları saklıdır.</p>
            <p>Türkiye'de tasarlandı · Demo amaçlı e-ticaret projesidir.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h4 className="text-sm font-semibold mb-3">{title}</h4>
      <ul className="space-y-2">
        {links.map((l, i) => (
          <li key={i}>
            <Link href={l.href} className="text-sm text-muted hover:text-foreground transition-colors">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
