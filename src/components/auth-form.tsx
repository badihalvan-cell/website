"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Eye, EyeOff, Truck, Palette, ShieldCheck, ArrowLeft } from "lucide-react";
import { Button } from "./ui/button";
import { useToast } from "./toaster";

const WALL = [
  "/images/deniz_mockup.jpg",
  "/images/marakesh.jpg",
  "/images/bb.jpg",
  "/images/vcc.jpg",
  "/images/f.jpg",
  "/images/vc.jpg",
  "/images/melting-heart.jpg",
];

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const push = useToast((s) => s.push);
  const isLogin = mode === "login";
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`/api/auth/${isLogin ? "login" : "register"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(isLogin ? { email: form.email, password: form.password } : form),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      push(isLogin ? "Tekrar hoş geldin!" : "Hesabın oluşturuldu!");
      router.push(data.role === "ADMIN" ? "/admin" : "/hesap");
      router.refresh();
    } else {
      push(data.error ?? "Bir hata oluştu", "error");
    }
  }

  const field = "block";
  const label = "text-[13px] font-medium text-foreground/80 mb-1.5 block";
  const input =
    "w-full h-12 px-3.5 rounded-xl border border-border bg-foreground/[0.03] text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent placeholder:text-muted/60";

  return (
    <div className="grid lg:grid-cols-2 min-h-[calc(100svh-4rem)]">
      {/* ===== Brand panel (real-photo wall) ===== */}
      <aside className="dark relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#0d0a1e] p-12 text-foreground">
        {/* tilted scrolling photo wall */}
        <div
          aria-hidden
          className="absolute inset-0 opacity-40"
          style={{ transform: "rotate(-8deg) scale(1.4)", transformOrigin: "center" }}
        >
          <div className="absolute inset-0 grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-4 animate-vmarquee">
              {[...WALL, ...WALL].map((src, i) => (
                <div key={i} className="relative aspect-[3/4] rounded-2xl overflow-hidden">
                  <Image src={src} alt="" fill sizes="220px" className="object-cover" />
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-4 animate-vmarquee-rev">
              {[...WALL.slice().reverse(), ...WALL.slice().reverse()].map((src, i) => (
                <div key={i} className="relative aspect-[3/4] rounded-2xl overflow-hidden">
                  <Image src={src} alt="" fill sizes="220px" className="object-cover" />
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* legibility overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0d0a1e]/92 via-[#0d0a1e]/70 to-[#0d0a1e]/92" />
        <div className="absolute inset-0 hero-mesh opacity-60" />

        <div className="relative z-10">
          <Link href="/" aria-label="blockcase" className="inline-block">
            <Image src="/logo.png" alt="blockcase" width={846} height={362} className="h-9 w-auto" />
          </Link>
        </div>
        <div className="relative z-10 max-w-sm">
          <h2 className="font-display text-[clamp(40px,4vw,64px)] leading-[0.92]">
            Telefonun kadar <span className="text-primary">özel</span>.
          </h2>
          <p className="text-foreground/75 mt-4 leading-relaxed">
            Hesabını oluştur; tasarımların, siparişlerin ve kargo takibin tek yerde olsun.
          </p>
          <ul className="mt-7 space-y-3">
            {[
              { icon: Palette, t: "Kendi tasarımlarını kaydet" },
              { icon: Truck, t: "Siparişlerini ve kargonu takip et" },
              { icon: ShieldCheck, t: "Hızlı ve güvenli ödeme" },
            ].map((b) => (
              <li key={b.t} className="flex items-center gap-3 text-sm text-foreground/85">
                <span className="grid place-items-center size-9 rounded-xl bg-primary/15 text-primary shrink-0">
                  <b.icon className="size-4" />
                </span>
                {b.t}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative z-10 text-xs text-foreground/45">
          © {new Date().getFullYear()} blockcase
        </div>
      </aside>

      {/* ===== Form ===== */}
      <div className="flex items-center justify-center px-4 sm:px-8 py-12">
        <div className="w-full max-w-sm">
          {/* mobile logo */}
          <Link href="/" aria-label="blockcase" className="lg:hidden inline-block mb-8">
            <Image src="/logo.png" alt="blockcase" width={846} height={362} className="h-8 w-auto" />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="size-4" /> Mağazaya dön
          </Link>

          <h1 className="font-display text-[clamp(36px,6vw,52px)] leading-none">
            {isLogin ? "Tekrar hoş geldin" : "Aramıza katıl"}
          </h1>
          <p className="text-muted text-sm mt-2 mb-8">
            {isLogin
              ? "Hesabına giriş yap, kaldığın yerden devam et."
              : "Birkaç saniyede üye ol, ilk tasarımını yap."}
          </p>

          <form onSubmit={submit} className="space-y-4">
            {!isLogin && (
              <div className={field}>
                <label htmlFor="name" className={label}>
                  Ad Soyad
                </label>
                <input
                  id="name"
                  className={input}
                  placeholder="Adın ve soyadın"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
            )}
            <div className={field}>
              <label htmlFor="email" className={label}>
                E-posta
              </label>
              <input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                className={input}
                placeholder="ornek@eposta.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className={field}>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className={label.replace(" mb-1.5 block", "")}>
                  Şifre
                </label>
                {isLogin && (
                  <span className="text-xs text-muted">En az 6 karakter</span>
                )}
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPw ? "text" : "password"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  className={`${input} pr-11`}
                  placeholder="••••••••"
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? "Şifreyi gizle" : "Şifreyi göster"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 grid place-items-center size-9 rounded-lg text-muted hover:text-foreground transition-colors cursor-pointer"
                >
                  {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" loading={loading} className="w-full !mt-6">
              {isLogin ? "Giriş Yap" : "Hesabı Oluştur"}
            </Button>
          </form>

          {isLogin && (
            <div className="mt-5 rounded-xl border border-border bg-foreground/[0.02] p-3 text-xs text-muted">
              <p className="font-semibold text-foreground/80 mb-1">Demo hesaplar</p>
              <p>Yönetici: admin@kilifim.com · admin123</p>
              <p>Müşteri: ayse@example.com · müşteri123</p>
            </div>
          )}

          <p className="text-sm text-muted mt-6">
            {isLogin ? "Hesabın yok mu? " : "Zaten üye misin? "}
            <Link href={isLogin ? "/kayit" : "/giris"} className="text-primary font-semibold hover:underline">
              {isLogin ? "Hemen kayıt ol" : "Giriş yap"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
