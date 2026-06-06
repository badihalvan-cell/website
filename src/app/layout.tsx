import type { Metadata } from "next";
import { Hanken_Grotesk, Big_Shoulders } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/lib/settings";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PopupAd } from "@/components/popup-ad";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/toaster";

// Body: humanist grotesk, highly readable, latin-ext (Turkish) coverage.
const body = Hanken_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

// Display: condensed poster-grotesque with character; replaces the Bebas default.
const display = Big_Shoulders({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700", "800"],
  variable: "--font-display-face",
  display: "swap",
  adjustFontFallback: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: {
      default: `${settings.brandName} — ${settings.tagline}`,
      template: `%s · ${settings.brandName}`,
    },
    description:
      "Telefon modeline özel, baskılı ve tasarımını kendin yapabileceğin premium telefon kılıfları. Hızlı kargo, kolay iade.",
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [settings, session] = await Promise.all([getSettings(), getSession()]);
  const popup = await prisma.popupAd.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        {/* Prevent theme flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('kilifim-theme');if(t==='light'){document.documentElement.classList.remove('dark')}else{document.documentElement.classList.add('dark')}}catch(e){document.documentElement.classList.add('dark')}})();`,
          }}
        />
      </head>
      <body className={`${body.variable} ${display.variable} antialiased`}>
        <ThemeProvider>
          <Toaster />
          <Header
            brandName={settings.brandName}
            bannerText={settings.bannerText}
            user={session}
          />
          <main className="min-h-[70vh]">{children}</main>
          <Footer settings={settings} />
          {popup && (
            <PopupAd
              id={popup.id}
              title={popup.title}
              text={popup.text}
              imageUrl={popup.imageUrl}
              linkUrl={popup.linkUrl}
              linkLabel={popup.linkLabel}
            />
          )}
        </ThemeProvider>
      </body>
    </html>
  );
}
