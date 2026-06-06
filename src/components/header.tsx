"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  Sun,
  Moon,
  User,
  Menu,
  X,
  Sparkles,
  Search,
  LogOut,
  LayoutDashboard,
  Package,
} from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { useTheme } from "./theme-provider";
import type { SessionUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/urunler", label: "Tüm Kılıflar" },
  { href: "/urunler?kategori=premium", label: "Premium" },
  { href: "/kendi-kilifini-yap", label: "Kendi Kılıfını Yap", highlight: true },
  { href: "/kargo-takip", label: "Kargo Takip" },
];

export function Header({
  brandName,
  bannerText,
  user,
}: {
  brandName: string;
  bannerText: string;
  user: SessionUser | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const count = useCart((s) => s.count());
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMenu(false);
    router.refresh();
  }

  return (
    <>
      {/* Promo banner */}
      {bannerText && (
        <div className="gradient-primary text-white text-xs sm:text-sm overflow-hidden">
          <div className="flex whitespace-nowrap animate-marquee py-2">
            {Array.from({ length: 2 }).map((_, k) => (
              <div key={k} className="flex shrink-0">
                {Array.from({ length: 4 }).map((_, i) => (
                  <span key={i} className="mx-8 inline-flex items-center gap-2 font-medium">
                    <Sparkles className="size-3.5" /> {bannerText}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <header
        className={cn(
          "sticky top-0 z-50 transition-all duration-300",
          scrolled ? "glass-strong shadow-lg" : "glass"
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Logo (pixel-art wordmark) */}
            <Link href="/" className="shrink-0 group" aria-label={brandName}>
              <Image
                src="/logo.png"
                alt={brandName}
                width={846}
                height={362}
                priority
                className="h-7 sm:h-8 w-auto transition-transform group-hover:-translate-y-0.5"
              />
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    "px-3.5 py-2 rounded-lg text-sm font-medium transition-colors",
                    n.highlight
                      ? "text-primary hover:bg-primary/10"
                      : "text-muted hover:text-foreground hover:bg-foreground/5"
                  )}
                >
                  {n.label}
                </Link>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-1.5">
              <Link
                href="/urunler"
                className="hidden sm:grid place-items-center size-10 rounded-xl text-muted hover:text-foreground hover:bg-foreground/5 transition-colors"
                aria-label="Ara"
              >
                <Search className="size-5" />
              </Link>

              <button
                onClick={toggle}
                className="grid place-items-center size-10 rounded-xl text-muted hover:text-foreground hover:bg-foreground/5 transition-colors cursor-pointer"
                aria-label="Tema değiştir"
              >
                {mounted && theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
              </button>

              {/* User */}
              <div className="relative">
                <button
                  onClick={() => (user ? setMenu((v) => !v) : router.push("/giris"))}
                  className="grid place-items-center size-10 rounded-xl text-muted hover:text-foreground hover:bg-foreground/5 transition-colors cursor-pointer"
                  aria-label="Hesabım"
                >
                  <User className="size-5" />
                </button>
                <AnimatePresence>
                  {menu && user && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-56 glass-strong rounded-2xl p-2 shadow-xl"
                    >
                      <div className="px-3 py-2 border-b border-border mb-1">
                        <p className="text-sm font-semibold truncate">{user.name}</p>
                        <p className="text-xs text-muted truncate">{user.email}</p>
                      </div>
                      <MenuLink href="/hesap" icon={Package} label="Hesabım & Siparişler" />
                      {user.role === "ADMIN" && (
                        <MenuLink href="/admin" icon={LayoutDashboard} label="Admin Panel" />
                      )}
                      <button
                        onClick={logout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-danger hover:bg-danger/10 transition-colors cursor-pointer"
                      >
                        <LogOut className="size-4" /> Çıkış Yap
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Cart */}
              <Link
                href="/sepet"
                className="relative grid place-items-center size-10 rounded-xl text-foreground hover:bg-foreground/5 transition-colors"
                aria-label="Sepet"
              >
                <ShoppingBag className="size-5" />
                {mounted && count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 grid place-items-center min-w-5 h-5 px-1 rounded-full gradient-primary text-white text-[11px] font-bold"
                  >
                    {count}
                  </motion.span>
                )}
              </Link>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setOpen((v) => !v)}
                className="lg:hidden grid place-items-center size-10 rounded-xl text-foreground hover:bg-foreground/5 transition-colors cursor-pointer"
                aria-label="Menü"
              >
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile nav */}
        <AnimatePresence>
          {open && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden border-t border-border"
            >
              <div className="px-4 py-3 flex flex-col gap-1">
                {NAV.map((n) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    className={cn(
                      "px-3.5 py-2.5 rounded-xl text-sm font-medium",
                      n.highlight ? "text-primary bg-primary/10" : "hover:bg-foreground/5"
                    )}
                  >
                    {n.label}
                  </Link>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

function MenuLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: typeof Package;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm hover:bg-foreground/5 transition-colors"
    >
      <Icon className="size-4" /> {label}
    </Link>
  );
}
